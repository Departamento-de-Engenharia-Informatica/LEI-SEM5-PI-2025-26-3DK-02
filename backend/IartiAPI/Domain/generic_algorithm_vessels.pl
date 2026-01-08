% =========================================================
%  Módulo: Algoritmo Genético (Versão Adaptada para Integração)
% =========================================================

:- module(generic_algorithm_vessels, [
    initialize/10
]).

:- use_module(library(random)).
:- use_module(library(lists)).

% Parâmetros Dinâmicos
:- dynamic generations/1.
:- dynamic population/1.
:- dynamic prob_crossover/1.
:- dynamic prob_mutation/1.
:- dynamic maxDelay/1.
:- dynamic last_best/1.
:- dynamic g_stable/1.
:- dynamic gStableMax/1.
:- dynamic vessels_count/1.

% =========================================================
%  PREDICADO PRINCIPAL
% =========================================================
% initialize(+Generations, +PopSize, +VesselsList, +ProbCross, +ProbMut, +StableGens, +MaxDelay, +TimeLimit, -FinalPop, -StopReason)
initialize(Generations, PopSize, VesselsList, ProbCross, ProbMut, StableGens, MaxDelay, TimeLimit, FinalResult, StopReason) :-
    retractall(generations(_)), asserta(generations(Generations)),
    retractall(population(_)), asserta(population(PopSize)),
    
    length(VesselsList, NumVessels),
    retractall(vessels_count(_)), asserta(vessels_count(NumVessels)),
    
    PC is ProbCross / 100.0,
    retractall(prob_crossover(_)), asserta(prob_crossover(PC)),
    
    PM is ProbMut / 100.0,
    retractall(prob_mutation(_)), asserta(prob_mutation(PM)),
    
    retractall(last_best(_)), asserta(last_best(999999)),
    retractall(g_stable(_)), asserta(g_stable(0)),
    retractall(gStableMax(_)), asserta(gStableMax(StableGens)),
    retractall(maxDelay(_)), asserta(maxDelay(MaxDelay)),

    % Capturar o tempo de início
    get_time(StartTime),

    generate_population_internal(PopSize, VesselsList, Population),
    evaluate_population(Population, EvaluatedPop),
    order_population(EvaluatedPop, SortedPop),
    
    % Iniciar Ciclo Evolutivo (Passando StartTime e TimeLimit)
    evolve(0, Generations, SortedPop, StartTime, TimeLimit, FinalResult, StopReason).

% =========================================================
%  CICLO EVOLUTIVO (EVOLVE) - TODOS COM 7 ARGUMENTOS
% =========================================================

% 1. Critério de Paragem: Tempo Excedido
evolve(_, _, [Best*Fit|_], StartTime, TimeLimit, [Best*Fit], 'Time Limit Reached') :-
    get_time(Now),
    Elapsed is Now - StartTime,
    Elapsed >= TimeLimit, !.

% 2. Critério de Paragem: Atraso alvo atingido (0 ou menor que MaxDelay)
evolve(_, _, [Best*Fit|_], _, _, [Best*Fit], 'Target delay achieved') :-
    maxDelay(Max),
    Fit =< Max, !.

% 3. Critério de Paragem: Máximo de Gerações
evolve(Gen, MaxGen, [Best*Fit|_], _, _, [Best*Fit], 'Maximum generations reached') :-
    Gen >= MaxGen, !.

% 4. Passo Recursivo (Note que agora o cabeçalho tem 7 argumentos!)
evolve(Gen, MaxGen, Population, StartTime, TimeLimit, FinalResult, StopReason) :-
    Population = [BestGene*BestFit | _],
    
    % Verificar Estabilidade
    check_stability(BestFit, IsStable),
    (IsStable == true ->
        FinalResult = [BestGene*BestFit],
        StopReason = 'Population stabilized'
    ;
        % Criar Nova Geração
        population(PopSize),
        
        % Elitismo: Mantém os 2 melhores
        ElitismCount = 2,
        take(ElitismCount, Population, Elites),
        
        % Gera o resto via Crossover/Mutação
        NumParents is PopSize - ElitismCount,
        
        shuffle_population(Population, Shuffled),
        crossover_loop(NumParents, Shuffled, Children),
        mutation_loop(Children, MutatedChildren),
        
        % Juntar Elites + Novos
        extract_genes(Elites, EliteGenes),
        append(EliteGenes, MutatedChildren, NewGenGenes),
        
        % Avaliar e Ordenar
        evaluate_population(NewGenGenes, EvalNew),
        order_population(EvalNew, SortedNew),
        
        NextGen is Gen + 1,
        % Chamada recursiva mantendo o StartTime e TimeLimit
        evolve(NextGen, MaxGen, SortedNew, StartTime, TimeLimit, FinalResult, StopReason)
    ).

% =========================================================
%  RESTO DO CÓDIGO (Igual)
% =========================================================

check_stability(CurrentBest, true) :-
    last_best(Last),
    CurrentBest =:= Last,
    g_stable(Count),
    gStableMax(Limit),
    NewCount is Count + 1,
    retractall(g_stable(_)), asserta(g_stable(NewCount)),
    NewCount >= Limit.

check_stability(CurrentBest, false) :-
    retractall(last_best(_)), asserta(last_best(CurrentBest)),
    retractall(g_stable(_)), asserta(g_stable(0)).

generate_population_internal(0, _, []) :- !.
generate_population_internal(N, VesselsList, [Ind|Rest]) :-
    random_permutation(VesselsList, Ind),
    N1 is N - 1,
    generate_population_internal(N1, VesselsList, Rest).

evaluate_population([], []).
evaluate_population([Ind|Rest], [Ind*Fitness|EvalRest]) :-
    evaluate(Ind, Fitness),
    evaluate_population(Rest, EvalRest).

evaluate(Schedule, TotalDelay) :-
    evaluate_recursive(Schedule, [], 0, TotalDelay).

evaluate_recursive([], _, TotalDelay, TotalDelay).
evaluate_recursive([vessel(Dock, _, ETA, ETD, UT, LT)|Rest], DockTimes, CurrentDelay, FinalDelay) :-
    get_dock_time(Dock, DockTimes, FreeTime),
    StartTime is max(ETA, FreeTime),
    EndTime is StartTime + UT + LT,
    (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0),
    NewDelay is CurrentDelay + Delay,
    update_dock_time(Dock, EndTime, DockTimes, NewDockTimes),
    evaluate_recursive(Rest, NewDockTimes, NewDelay, FinalDelay).

get_dock_time(_, [], 0).
get_dock_time(Dock, [(Dock, Time)|_], Time) :- !.
get_dock_time(Dock, [_|Rest], Time) :- get_dock_time(Dock, Rest, Time).

update_dock_time(Dock, Time, [], [(Dock, Time)]).
update_dock_time(Dock, Time, [(Dock, _)|Rest], [(Dock, Time)|Rest]) :- !.
update_dock_time(Dock, Time, [H|Rest], [H|NewRest]) :- update_dock_time(Dock, Time, Rest, NewRest).

order_population(Pop, Sorted) :- sort(2, @=<, Pop, Sorted).

shuffle_population(Pop, Shuffled) :- random_permutation(Pop, Shuffled).
extract_genes([], []).
extract_genes([Gene*_|Rest], [Gene|Genes]) :- extract_genes(Rest, Genes).
take(0, _, []).
take(N, [H|T], [H|R]) :- N > 0, N1 is N - 1, take(N1, T, R).

crossover_loop(0, _, []).
crossover_loop(N, Pop, [Child|Rest]) :-
    N > 0, random_member(P1*_, Pop), random_member(P2*_, Pop), prob_crossover(PC), random(0.0, 1.0, R),
    (R =< PC -> cross_wrapper(P1, P2, Child) ; Child = P1),
    N1 is N - 1, crossover_loop(N1, Pop, Rest).

cross_wrapper(P1, P2, Child) :-
    length(P1, Len), Len > 1, random(0, Len, CP1), random(0, Len, CP2),
    Min is min(CP1, CP2), Max is max(CP1, CP2), crossover_order(P1, P2, Min, Max, Child).
cross_wrapper(P1, _, P1).

mutation_loop([], []).
mutation_loop([Ind|Rest], [Mutated|MutRest]) :-
    prob_mutation(PM), random(0.0, 1.0, R),
    (R =< PM -> mutate_swap(Ind, Mutated) ; Mutated = Ind),
    mutation_loop(Rest, MutRest).

mutate_swap(List, Mutated) :-
    length(List, Len), Len > 1, random(0, Len, I1), random(0, Len, I2), I1 \= I2, swap(List, I1, I2, Mutated).
mutate_swap(L, L).

crossover_order(P1, P2, Min, Max, Child) :-
    sublist_idx(P1, Min, Max, Segment), subtract(P2, Segment, Remaining), fill_child(Remaining, Segment, Min, Child).
sublist_idx(List, Start, End, Sub) :- findall(X, (between(Start, End, I), nth0(I, List, X)), Sub).
fill_child(Remaining, Segment, CutPoint, Child) :-
    length(Prefix, CutPoint), append(Prefix, RestRem, Remaining), append(Prefix, Segment, Temp), append(Temp, RestRem, Child).
swap(List, I1, I2, Result) :-
    nth0(I1, List, E1), nth0(I2, List, E2), replace_nth0(List, I1, E2, Temp), replace_nth0(Temp, I2, E1, Result).
replace_nth0([_|T], 0, X, [X|T]).
replace_nth0([H|T], I, X, [H|R]) :- I > 0, I1 is I - 1, replace_nth0(T, I1, X, R).