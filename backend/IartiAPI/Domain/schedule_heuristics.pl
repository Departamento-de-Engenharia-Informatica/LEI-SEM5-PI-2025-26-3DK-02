:- module(schedule_heuristics, [
    vessel/6,
    heuristic_per_dock/4,
    heuristic_all_docks/5
]).

:- dynamic vessel/6.
:- use_module(library(lists)).

% =========================================================
%  Extrair navios de uma doca
% =========================================================
vessels_for_dock(Dock, Vs) :-
    findall(vessel(Dock, Name, ETA, ETD, UT, LT),
        vessel(Dock, Name, ETA, ETD, UT, LT),
        Vs).

% =========================================================
%  Sequenciação temporal — (Vessel, Start, End)
% =========================================================
sequence_temporization([], []).
sequence_temporization(
    [vessel(Dock,Name,ETA,ETD,UT,LT)|Rest],
    [(vessel(Dock,Name,ETA,ETD,UT,LT), Tin, Tend) | Seq]
) :-
    sequence_temporization(Rest, PrevSeq),
    (
        PrevSeq = [] ->
            Tin = ETA
    ;
        PrevSeq = [(_,_,PrevEnd)|_],
        (ETA > PrevEnd -> Tin = ETA ; Tin is PrevEnd+1)
    ),
    Tend is Tin + UT + LT - 1,
    Seq = PrevSeq.

% =========================================================
%  Cálculo de atrasos
% =========================================================
sum_delays([], 0).
sum_delays([(vessel(_,_,_,ETD,_,_),_,Tend)|Resto], Delay) :-
    Tdep is Tend + 1,
    (Tdep > ETD -> Late is Tdep - ETD ; Late = 0),
    sum_delays(Resto, D2),
    Delay is Late + D2.

% =========================================================
%  HEURÍSTICAS
% =========================================================

% --- Early Arrival Time (EAT)
order_eat(Vs, Ordered) :-
    findall((ETA,V), (member(V,Vs), V=vessel(_,_,ETA,_,_,_)), P),
    sort(P, S),
    pairs_values(S, Ordered).

% --- Early Departure Time (EDT)
order_edt(Vs, Ordered) :-
    findall((ETD,V), (member(V,Vs), V=vessel(_,_,_,ETD,_,_)), P),
    sort(P, S),
    pairs_values(S, Ordered).

% --- Shortest Processing Time (SPT)
order_spt(Vs, Ordered) :-
    findall((T,V),
        (member(V,Vs), V=vessel(_,_,_,_,UT,LT), T is UT+LT),
        P),
    sort(P, S),
    pairs_values(S, Ordered).

% --- Minimum Slack Time (MST)
order_mst(Vs, Ordered) :-
    findall((Slack,V),
        ( member(V,Vs),
          V=vessel(_,_,ETA,ETD,UT,LT),
          Slack is ETD - (ETA + UT + LT)
        ),
        P),
    sort(P, S),
    pairs_values(S, Ordered).

% --- Combined heuristic (nova)
% Score = 2*ETD - ETA - (UT+LT)
order_combined(Vs, Ordered) :-
    findall((Score,V),
        ( member(V,Vs),
          V=vessel(_,_,ETA,ETD,UT,LT),
          Score is 2*ETD - ETA - (UT+LT)
        ),
        P),
    sort(P, S),
    pairs_values(S, Ordered).

% =========================================================
%  Escolher heurística
% =========================================================
pick_order(eat, Vs, O) :- order_eat(Vs, O).
pick_order(edt, Vs, O) :- order_edt(Vs, O).
pick_order(spt, Vs, O) :- order_spt(Vs, O).
pick_order(mst, Vs, O) :- order_mst(Vs, O).
pick_order(combined, Vs, O) :- order_combined(Vs, O).

% =========================================================
%  Heurística por doca
% =========================================================
heuristic_per_dock(Type, Dock, Seq, Delay) :-
    vessels_for_dock(Dock, Vs),
    ( Vs = [] ->
        Seq = [], Delay = 0
    ;
        pick_order(Type, Vs, Ordered),
        sequence_temporization(Ordered, Seq),
        sum_delays(Seq, Delay)
    ).

% =========================================================
%  Heurística em todas as docas + tempo
% =========================================================
heuristic_all_docks(Type, Schedule, TotalDelay, T0, T1) :-
    get_time(T0),
    findall(D, vessel(D,_,_,_,_,_), Duplicates),
    list_to_set(Duplicates, Docks),
    findall(Dock-Seq-Delay,
        (member(Dock, Docks),
         heuristic_per_dock(Type, Dock, Seq, Delay)),
        Schedule),
    total_delay(Schedule, TotalDelay),
    get_time(T1).

total_delay([], 0).
total_delay([_-_-D|R], Total) :-
    total_delay(R, R2),
    Total is D + R2.
S