:-dynamic generations/1.
:-dynamic population/1.
:-dynamic prob_crossover/1.
:-dynamic prob_mutation/1.
:-dynamic maxDelay/1.
:-dynamic last_best/1.
:-dynamic g_stable/1.
:-dynamic gStableMax/1.

% ----------------------------------------------------------------
% vessel(NavId, Dock, LoadTime, UnloadTime, ETA, ETD).
% ----------------------------------------------------------------
vessel(v1, 1, 2, 1, 1, 5).   
vessel(v2, 2, 3, 1, 2, 7).   
vessel(v3, 1, 1, 1, 3, 6).   
vessel(v4, 2, 2, 2, 1, 8).   
vessel(v5, 1, 1, 2, 2, 5).   

% ----------------------------------------------------------------
% Schedule of vessels.
% ----------------------------------------------------------------
:-dynamic vessels/1.

% ----------------------------------------------------------------
% parameters initialization
% ----------------------------------------------------------------
initialize(Qtd_generate, Population_size, Qtd_vessels, Prob_crossover, Prob_mutation, Stable, Max):- 
    (retract(generations(_));true), asserta(generations(Qtd_generate)),
	(retract(population(_));true), asserta(population(Population_size)),
	(retract(vessels(_));true), asserta(vessels(Qtd_vessels)),
	PC is Prob_crossover/100, 
	(retract(prob_crossover(_));true), 	asserta(prob_crossover(PC)),
	PM is Prob_mutation/100, 
	(retract(prob_mutation(_));true), asserta(prob_mutation(PM)),
	(retract(last_best(_));true), asserta(last_best(999999)),
	(retract(g_stable(_));true), asserta(g_stable(0)),
	(retract(gStableMax(_));true), asserta(gStableMax(Stable)),
	(retract(maxDelay(_));true), asserta(maxDelay(Max)),
	generate.

% ----------------------------------------------------------------
% Creation of initial population
% ----------------------------------------------------------------
generate:-
    generate_population(Pop),
    write('Pop='), write(Pop), nl,
    evaluate_population(Pop,PopValue),
    write('PopValue='),write(PopValue),nl,
    order_population(PopValue,PopOrd),
    write('PopOrd='),write(PopOrd),nl,
    generations(NG),
    generate_generation(0,NG,PopOrd).

generate_population(Pop):-
    population(PopSize),
    vessels(NumV),
    findall(Vessel, 
        vessel(Vessel,_,_,_,_,_),
        VesselsList),
    generate_population(PopSize,VesselsList,NumV,Pop).

generate_population(0,_,_,[]):-!.
generate_population(PopSize,VesselsList,NumV,[Ind|Rest]):-
    PopSize1 is PopSize-1,
    generate_population(PopSize1,VesselsList,NumV,Rest),
    generate_individual(VesselsList,NumV,Ind),
    not(member(Ind,Rest)).
    
generate_individual(_, 0, []) :- !.
generate_individual([G],1,[G]) :- !.
generate_individual(VesselsList,NumV,[G|Rest]):-
    NumTemp is NumV + 1, % to use with random
    random(1,NumTemp,N),
    remove(N,VesselsList,G,NewList),
    NumT1 is NumV-1,
    generate_individual(NewList,NumT1,Rest).

remove(1,[G|Rest],G,Rest).
remove(N,[G1|Rest],G,[G1|Rest1]):- N1 is N-1,
            remove(N1,Rest,G,Rest1).
            
% ----------------------------------------------------------------
% Evaluation of population
% ----------------------------------------------------------------
% FALTA IMPLEMENTAR NESTA PARTE
% ----------------------------------------------------------------
% SUPORTAR MULTICRANE
% ----------------------------------------------------------------

evaluate_population([],[]).
evaluate_population([Ind|Rest],[Ind*V|Rest1]):-
    evaluate(Ind,V),
    evaluate_population(Rest,Rest1).

evaluate(Seq,V):- evaluate(Seq,[],V).

evaluate([ ],_,0). 
evaluate([T|Rest], Docks, V) :-
    vessel(T, Dock, Load, Unload, ETA, ETD),
    get_dock_time(Dock, Docks, DockFreeTime),
    (DockFreeTime < ETA -> StartTime = ETA ; StartTime = DockFreeTime),
    FinishTime is StartTime + Load + Unload,
    (FinishTime =< ETD -> Delay = 0 ; Delay is FinishTime - ETD),
    update_dock_time(Dock, FinishTime, Docks, UpdatedDocks),
    evaluate(Rest, UpdatedDocks, VRest),
    V is Delay + VRest.

% ===========================================================================
% PREDICADOS AUXILIARES (Gestão das Docas)
% ===========================================================================

% get_dock_time(+DockId, +ListDocks, -Time)
% Se a doca não estiver na lista, assume-se que está livre no tempo 0.
get_dock_time(_, [], 0).
get_dock_time(Dock, [(Dock, Time)|_], Time) :- !.
get_dock_time(Dock, [_|Rest], Time) :- 
    get_dock_time(Dock, Rest, Time).

% update_dock_time(+DockId, +NewTime, +CurrentDocks, -NewDocks)
% Atualiza o tempo da doca se ela existir, ou adiciona-a se for nova.
update_dock_time(Dock, Time, [], [(Dock, Time)]).
update_dock_time(Dock, Time, [(Dock, _)|Rest], [(Dock, Time)|Rest]) :- !.
update_dock_time(Dock, Time, [H|Rest], [H|UpdatedRest]) :- 
    update_dock_time(Dock, Time, Rest, UpdatedRest).
    
% ----------------------------------------------------------------
% Order population by fitness to do the crossover and mutation
% ----------------------------------------------------------------

order_population(PopValue,PopValueOrd):-
    bsort(PopValue,PopValueOrd).

bsort([X],[X]):-!.
bsort([X|Xs],Ys):-
    bsort(Xs,Zs),
    bchange([X|Zs],Ys).


bchange([X],[X]):-!.

bchange([X*VX,Y*VY|L1],[Y*VY|L2]):-
    VX>VY,!,
    bchange([X*VX|L1],L2).

bchange([X|L1],[X|L2]):-bchange(L1,L2).

% ----------------------------------------------------------------
% Generate other solutions with crossover and mutation
% ----------------------------------------------------------------
% COISAS EM FALTA NESTA PARTE
% ----------------------------------------------------------------
% PRESERVAR INDIVÍDUO COM MENOR DELAY AO FAZER NOVA GERAÇÃO (CROSSOVER ENTRE DELAYS ALTOS)
% ----------------------------------------------------------------

best_of_population([_Ind*V|_], V).

goal_achieved(Pop) :-
    member(_Ind*V, Pop),
    maxDelay(MaxDelay),
    V =< MaxDelay, !.
    
generate_generation(G,G,Pop):-!,
	write('Generation '), write(G), write(':'), nl, write(Pop), nl.
generate_generation(N, NG, Pop) :-
    % Critério 1: verificar se algum indivíduo atingiu valor aceitável
    ( goal_achieved(Pop) ->
        maxDelay(MaxDelay),
        write('Terminated by goal achieved (delay <= '), write(MaxDelay), write(')'), nl,
        !
    ;
    % Critério 2: verificar se população estabilizou
    best_of_population(Pop, BestVal),
    last_best(LastBest),
    g_stable(GSt),
    ( BestVal =:= LastBest -> 
        GSt1 is GSt + 1
    ;
        GSt1 is 0
    ),
    retractall(last_best(_)), asserta(last_best(BestVal)),
    retractall(g_stable(_)), asserta(g_stable(GSt1)),
    gStableMax(S),  % número de gerações consecutivas para considerar estável
    ( GSt1 >= S ->
        write('Terminated by population stabilization for '), write(S), write(' generations'), nl,
        !
    ;
    % Critério 3: número máximo de gerações
    generations(NG),
    ( N >= NG ->
        write('Terminated by generation limit ('), write(NG), write(')'), nl,
        !
    ;
    
    % Caso contrário, continuar com crossover e mutação
    write('Generation '), write(N), write(':'), nl,
    write(Pop), nl,
    shuffle_population(Pop, ShuffledPop),
    crossover(ShuffledPop, NPop1),
    mutation(NPop1, NPop),
    evaluate_population(NPop, NPopValue),
    order_population(NPopValue, NPopOrd),
    N1 is N + 1,
    generate_generation(N1, NG, NPopOrd)
    ))).

shuffle_population(Pop, ShuffledPop) :-
    random_permutation(Pop, ShuffledPop).


generate_crossover_points(P1,P2):- generate_crossover_points1(P1,P2).

generate_crossover_points1(P1,P2):-
	vessels(N),
	NTemp is N+1,
	random(1,NTemp,P11),
	random(1,NTemp,P21),
	P11\==P21,!,
	((P11<P21,!,P1=P11,P2=P21);P1=P21,P2=P11).
generate_crossover_points1(P1,P2):-
	generate_crossover_points1(P1,P2).


crossover([ ],[ ]).
crossover([Ind*_],[Ind]).
crossover([Ind1*_,Ind2*_|Rest],[NInd1,NInd2|Rest1]):-
	generate_crossover_points(P1,P2),
	prob_crossover(Pcruz),random(0.0,1.0,Pc),
	((Pc =< Pcruz,!,
        cross(Ind1,Ind2,P1,P2,NInd1),
	  cross(Ind2,Ind1,P1,P2,NInd2))
	;
	(NInd1=Ind1,NInd2=Ind2)),
	crossover(Rest,Rest1).

fillh([ ],[ ]).

fillh([_|R1],[h|R2]):-
	fillh(R1,R2).

sublist(L1,I1,I2,L):-I1 < I2,!,
    sublist1(L1,I1,I2,L).

sublist(L1,I1,I2,L):-sublist1(L1,I2,I1,L).

sublist1([X|R1],1,1,[X|H]):-!, fillh(R1,H).

sublist1([X|R1],1,N2,[X|R2]):-!,N3 is N2 - 1,
	sublist1(R1,1,N3,R2).

sublist1([_|R1],N1,N2,[h|R2]):-N3 is N1 - 1,
		N4 is N2 - 1,
		sublist1(R1,N3,N4,R2).

rotate_right(L,K,L1):- vessels(N),
	T is N - K,
	rr(T,L,L1).

rr(0,L,L):-!.

rr(N,[X|R],R2):- N1 is N - 1,
	append(R,[X],R1),
	rr(N1,R1,R2).

remove([],_,[]):-!.

remove([X|R1],L,[X|R2]):- not(member(X,L)),!,
        remove(R1,L,R2).

remove([_|R1],L,R2):-
    remove(R1,L,R2).

insert([],L,_,L):-!.
insert([X|R],L,N,L2):-
    vessels(T),
   
    N1 is ((N - 1) mod T) + 1,
    insert1(X,N1,L,L1),
    N2 is N + 1,
    insert(R,L1,N2,L2).


insert1(X,1,L,[X|L]):-!.
insert1(X,N,[Y|L],[Y|L1]):-
    N1 is N-1,
    insert1(X,N1,L,L1).

cross(Ind1,Ind2,P1,P2,NInd11):-
    sublist(Ind1,P1,P2,Sub1),
    vessels(NumT),
    R is NumT-P2,
    rotate_right(Ind2,R,Ind21),
    remove(Ind21,Sub1,Sub2),
    P3 is P2 + 1,
    insert(Sub2,Sub1,P3,NInd1),
    removeh(NInd1,NInd11).


removeh([],[]).

removeh([h|R1],R2):-!,
    removeh(R1,R2).

removeh([X|R1],[X|R2]):-
    removeh(R1,R2).

mutation([],[]).
mutation([Ind|Rest],[NInd|Rest1]):-
	prob_mutation(Pmut),
	random(0.0,1.0,Pm),
	((Pm < Pmut,!,mutacao1(Ind,NInd));NInd = Ind),
	mutation(Rest,Rest1).

mutacao1(Ind,NInd):-
	generate_crossover_points(P1,P2),
	mutacao22(Ind,P1,P2,NInd).

mutacao22([G1|Ind],1,P2,[G2|NInd]):-
	!, P21 is P2-1,
	mutacao23(G1,P21,Ind,G2,NInd).
mutacao22([G|Ind],P1,P2,[G|NInd]):-
	P11 is P1-1, P21 is P2-1,
	mutacao22(Ind,P11,P21,NInd).

mutacao23(G1,1,[G2|Ind],G2,[G1|Ind]):-!.
mutacao23(G1,P,[G|Ind],G2,[G|NInd]):-
	P1 is P-1,
	mutacao23(G1,P1,Ind,G2,NInd).

% FALTA APLICAR UM MECANISMO PARA CALCULAR O TEMPO DE COMPUTAÇÃO PARA DEPOIS COMPARAR COM OUTROS MÉTODOS DE SCHEDULE 



















