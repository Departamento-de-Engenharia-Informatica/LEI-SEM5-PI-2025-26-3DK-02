:- module(generic_algorithm_vessels, [
    solve_dock_ga/6
]).

:- use_module(library(lists)).
:- use_module(library(random)).
:- use_module(schedule_by_minime_delay). % Para aceder a sequence_tmp e sum_delays [3, 4]

% --- Parâmetros Dinâmicos ---
:- dynamic generations/1.
:- dynamic population_size/1.
:- dynamic prob_crossover/1.
:- dynamic prob_mutation/1.
:- dynamic time_limit/1.
:- dynamic start_time/1.

% Inicializa parâmetros
initialize(NG, PS, P1, P2, Time) :-
    retractall(generations(_)), asserta(generations(NG)),
    retractall(population_size(_)), asserta(population_size(PS)),
    PC is P1/100, retractall(prob_crossover(_)), asserta(prob_crossover(PC)),
    PM is P2/100, retractall(prob_mutation(_)), asserta(prob_mutation(PM)),
    retractall(time_limit(_)), asserta(time_limit(Time)),
    get_time(Now), retractall(start_time(_)), asserta(start_time(Now)).

% --- Ponto de Entrada Principal ---
% DockVessels: Lista de vessels nessa doca
% NumCranes: Número de gruas a considerar na avaliação
% BestSeq: Sequência de saída
% BestDelay: Custo da melhor sequência
solve_dock_ga(DockVessels, NumCranes, NG, PS, TimeLimit, (BestSeq, BestDelay)) :-
    initialize(NG, PS, 70, 20, TimeLimit), % Ex: 70% crossover, 20% mutation
    generate_population(DockVessels, PS, Pop),
    evaluate_population(Pop, NumCranes, PopValue),
    sort_population(PopValue, PopSorted),
    PopSorted = [BestInitial | _],
    process_generations(0, NG, PopSorted, NumCranes, BestInitial, (BestSeq, BestDelay)).

% --- Loop de Gerações com Melhorias [1, 5] ---
process_generations(G, NG, Pop, _, CurrentBest, Result) :-
    (G >= NG ; time_exceeded), !,
    CurrentBest = Result*_Delay,
    Result = Result. % Retorna a melhor solução encontrada

process_generations(N, NG, Pop, NumCranes, BestInGen, FinalResult) :-
    % 1. Random Permutation antes do Crossover (Evitar vício de pares) [6]
    random_permutation(Pop, RandomizedPop),
    
    % 2. Extrair apenas os genes (sem o valor de fitness) para cruzar
    extract_genes(RandomizedPop, PopGenes),
    
    % 3. Crossover e Mutação
    crossover(PopGenes, NPop1),
    mutation(NPop1, NPopChildren),
    
    % 4. Avaliar Filhos
    evaluate_population(NPopChildren, NumCranes, ChildrenEvaluated),
    
    % 5. ELITISMO E SELEÇÃO [2]
    % Juntar Pais + Filhos
    append(Pop, ChildrenEvaluated, AllIndividuals),
    % Remover duplicados e ordenar
    sort(2, @=<, AllIndividuals, SortedAll), % Ordena pelo custo (menor delay)
    remove_duplicates_eval(SortedAll, UniqueSorted),
    
    % Selecionar os melhores (Tamanho da população original)
    population_size(PS),
    take(PS, UniqueSorted, NextGen),
    
    % Atualizar melhor global
    NextGen = [BestOfGen | _],
    
    N1 is N+1,
    process_generations(N1, NG, NextGen, NumCranes, BestOfGen, FinalResult).

% Verifica limite de tempo [5]
time_exceeded :-
    get_time(Now),
    start_time(Start),
    time_limit(Limit),
    Elapsed is Now - Start,
    Elapsed > Limit.

% --- Avaliação Adaptada ao Problema Portuário [3, 7] ---
evaluate_population([], _, []).
evaluate_population([Ind|Rest], NumCranes, [Ind*V|Rest1]):-
    evaluate(Ind, NumCranes, V),
    evaluate_population(Rest, NumCranes, Rest1).

evaluate(SeqVessels, NumCranes, TotalDelay) :-
    % Adaptação crucial: O tempo de processamento muda com N gruas [8]
    update_vessels_duration(SeqVessels, NumCranes, AdjustedVessels),
    % Reutiliza a lógica do minimo_delay.pl
    schedule_by_minime_delay:sequence_tmp(AdjustedVessels, SeqTriplets), 
    schedule_by_minime_delay:sum_delays(SeqTriplets, TotalDelay).

% Atualiza UT e LT com base no nº de gruas
update_vessels_duration([], _, []).
update_vessels_duration([V|Rest], NumCranes, [NewV|NewRest]) :-
    V = vessel(D, N, ETA, ETD, UT, LT),
    TotalOp is UT + LT,
    % Fórmula: ceil(Total / NumCranes) [8]
    NewTime is ceiling(TotalOp / NumCranes), 
    % Simplificação: Atribui tudo ao UT ou divide (depende do modelo, aqui ajusta-se UT)
    NewV = vessel(D, N, ETA, ETD, NewTime, 0), 
    update_vessels_duration(Rest, NumCranes, NewRest).

% --- Operadores Genéticos (Mantém base do professor com ajustes) ---
% Crossover (Order Crossover) [9, 10]
crossover([], []).
crossover([Ind], [Ind]).
crossover([Ind1, Ind2 | Rest], [NInd1, NInd2 | Rest1]) :-
    prob_crossover(P_Cross),
    maybe_cross(Ind1, Ind2, P_Cross, NInd1, NInd2),
    crossover(Rest, Rest1).

maybe_cross(Ind1, Ind2, Prob, Child1, Child2) :-
    random(0.0, 1.0, R),
    (R =< Prob -> 
        generate_crossover_points(Ind1, P1, P2), % Implementar baseado no ficheiro original [11]
        cross_ox(Ind1, Ind2, P1, P2, Child1),
        cross_ox(Ind2, Ind1, P1, P2, Child2)
    ; 
        Child1 = Ind1, Child2 = Ind2
    ).

% Mutação (Swap) [12]
mutation([], []).
mutation([Ind|Rest], [NInd|Rest1]) :-
    prob_mutation(P_Mut),
    maybe_mutate(Ind, P_Mut, NInd),
    mutation(Rest, Rest1).

maybe_mutate(Ind, Prob, NewInd) :-
    random(0.0, 1.0, R),
    (R < Prob -> 
        swap_mutation(Ind, NewInd) 
    ; 
        NewInd = Ind
    ).

swap_mutation(List, Result) :-
    length(List, Len),
    Len > 1,
    random(0, Len, I1),
    random(0, Len, I2),
    I1 \= I2,
    swap_elements(List, I1, I2, Result).

% --- Utilitários ---
generate_population(_, 0, []).
generate_population(Tasks, N, [Ind|Rest]) :-
    N > 0, N1 is N - 1,
    random_permutation(Tasks, Ind),
    generate_population(Tasks, N1, Rest).

extract_genes([], []).
extract_genes([Ind*_|Rest], [Ind|NewRest]) :- extract_genes(Rest, NewRest).

remove_duplicates_eval([], []).
remove_duplicates_eval([X*V|Rest], [X*V|NewRest]) :-
    \+ member(X*_, Rest), !, remove_duplicates_eval(Rest, NewRest).
remove_duplicates_eval([_|Rest], NewRest) :- remove_duplicates_eval(Rest, NewRest).

sort_population(Pop, Sorted) :- sort(2, @=<, Pop, Sorted).

take(0, _, []) :- !.
take(_, [], []) :- !.
take(N, [H|T], [H|R]) :- N > 0, N1 is N-1, take(N1, T, R).

% Incluir as funções de cross e swap elementares do ficheiro original se necessário
% (cross_ox, etc., baseados nos excertos [13, 14])