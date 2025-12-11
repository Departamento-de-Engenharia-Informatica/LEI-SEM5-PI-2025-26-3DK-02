:-dynamic generations/1.
:-dynamic population/1.
:-dynamic prob_crossover/1.
:-dynamic prob_mutation/1.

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
vessels(5).

% ----------------------------------------------------------------
% parameters initialization
% ----------------------------------------------------------------
initialize:- NG is 1, %Number of generations			
    (retract(generations(_));true), asserta(generations(NG)),
	PS is 5, %Quantity of population
	(retract(population(_));true), asserta(population(PS)),
	P1 is 80, %Probability of crossover
	PC is P1/100, 
	(retract(prob_crossover(_));true), 	asserta(prob_crossover(PC)),
	P2 is 5, %Probability of mutation
	PM is P2/100, 
	(retract(prob_mutation(_));true), asserta(prob_mutation(PM)).

% ----------------------------------------------------------------
% Creation of initial population
% ----------------------------------------------------------------
generate:-
    initialize,
    generate_population(Pop),
    write('Pop='), write(Pop), nl,
    evaluate_population(Pop,PopValue),
    write('PopValue='),write(PopValue),nl,
    order_population(PopValue,PopOrd),
    write('PopOrd='),write(PopOrd),nl.

generate_population(Pop):-
    population(PopSize),
    vessels(NumV),
    findall(Vessel,vessel(Vessel,_,_,_,_,_),VesselsList),
    generate_population(PopSize,VesselsList,NumV,Pop).

generate_population(0,_,_,[]):-!.
generate_population(PopSize,VesselsList,NumV,[Ind|Rest]):-
    PopSize1 is PopSize-1,
    generate_population(PopSize1,VesselsList,NumV,Rest),
    generate_individual(VesselsList,NumV,Ind),
    not(member(Ind,Rest)).
generate_population(PopSize,TasksList,NumT,L):-
    generate_population(PopSize,TasksList,NumT,L).
    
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
evaluate_population([],[]).
evaluate_population([Ind|Rest],[Ind*V|Rest1]):-
    evaluate(Ind,V),
    evaluate_population(Rest,Rest1).

evaluate(Seq,V):- evaluate(Seq,0,V).

evaluate([ ],_,0).
evaluate([T|Rest],Inst,V):-
    vessel(T, Dock, LoadTime, UnloadTime, ETA, ETD),
    ((Inst < ETA, !, FinInst is Inst+(ETA-Inst)+LoadTime+UnloadTime) ; (FinInst is Inst+LoadTime+UnloadTime)),
    evaluate(Rest,FinInst,VRest),
    ((FinInst =< ETD,!, VT is 0) ; (VT is FinInst-ETD)),
    V is VT+VRest.
    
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























