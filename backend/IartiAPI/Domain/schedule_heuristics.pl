:- module(schedule_heuristics, [
    heuristic_per_dock/4,
    heuristic_all_docks/5
]).

:- use_module(library(lists)).

vessels_for_dock(Dock, Vs) :-
    findall(vessel(Dock, Name, ETA, ETD, UT, LT),
            vessel(Dock, Name, ETA, ETD, UT, LT),
            Vs).

sequence_temporization([], []).
sequence_temporization([vessel(Dock,Name,ETA,ETD,UT,LT)|Rest],
                       [(vessel(Dock,Name,ETA,ETD,UT,LT), Tin, Tend)|RestSeq]) :-
    sequence_temporization(Rest, OldSeq),
    ( OldSeq = [] ->
        Tin is ETA
    ;
        OldSeq = [(_,_,PrevEnd)|_],
        ((ETA > PrevEnd, !, Tin = ETA) ; Tin is PrevEnd + 1)
    ),
    Tend is Tin + UT + LT - 1,
    RestSeq = OldSeq.

sum_delays([], 0).
sum_delays([(vessel(_,_,_,ETD,_,_), _, Tend)|R], Delay) :-
    Tdep is Tend + 1,
    ((Tdep > ETD, !, RA is Tdep - ETD) ; RA = 0),
    sum_delays(R, Rst),
    Delay is RA + Rst.

order_eat(Vs, Ordered) :-
    findall((ETA,V), (member(V,Vs), V=vessel(_,_,ETA,_,_,_)), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

order_edt(Vs, Ordered) :-
    findall((ETD,V), (member(V,Vs), V=vessel(_,_,_,ETD,_,_)), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

order_spt(Vs, Ordered) :-
    findall((P,V), (member(V,Vs), V=vessel(_,_,_,_,UT,LT), P is UT+LT), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

order_mst(Vs, Ordered) :-
    findall((Slack,V),
            (member(V,Vs),
             V=vessel(_,_,ETA,ETD,UT,LT),
             Slack is ETD - (ETA + UT + LT)),
            Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

pick_order(eat, Vs, Ordered) :- order_eat(Vs, Ordered).
pick_order(edt, Vs, Ordered) :- order_edt(Vs, Ordered).
pick_order(spt, Vs, Ordered) :- order_spt(Vs, Ordered).
pick_order(mst, Vs, Ordered) :- order_mst(Vs, Ordered).

heuristic_per_dock(Type, Dock, SeqTriplets, Delay) :-
    vessels_for_dock(Dock, Vs),
    ( Vs = [] ->
        SeqTriplets = [], Delay = 0
    ;
        pick_order(Type, Vs, Ordered),
        sequence_temporization(Ordered, SeqTriplets),
        sum_delays(SeqTriplets, Delay)
    ).

heuristic_all_docks(Type, Schedule, TotalDelay, T0, T1) :-
    get_time(T0),
    findall(Dock, vessel(Dock,_,_,_,_,_), DocksDup),
    list_to_set(DocksDup, Docks),
    findall(Dock-Seq-Delay,
        (member(Dock, Docks),
         heuristic_per_dock(Type, Dock, Seq, Delay)),
        Schedule),
    sum_all_delays(Schedule, TotalDelay),
    get_time(T1).

sum_all_delays([], 0).
sum_all_delays([_-_-D|R], T) :- sum_all_delays(R, T0), T is T0 + D.
