% ---------- SPT ONLY ----------

spt_schedule(Vessels, Schedule, TotalDelay) :-
    spt_order(Vessels, Ordered),
    spt_seq(Ordered, none, Schedule),
    spt_delay(Schedule, TotalDelay).

% --- Shortest Processing Time ordering
spt_order(Vs, Ordered) :-
    findall(
        (P,V),
        (
            member(V, Vs),
            V = vessel(_,_,_,_,UT,LT),
            P is UT + LT
        ),
        Pairs
    ),
    sort(Pairs, Sorted),
    spt_values(Sorted, Ordered).

spt_values([], []).
spt_values([(_,V)|R], [V|Vs]) :-
    spt_values(R, Vs).

% --- Sequencing
spt_seq([], _, []).
spt_seq([vessel(D,N,ETA,ETD,UT,LT)|R], PrevEnd,
        [(vessel(D,N,ETA,ETD,UT,LT),Start,End)|S]) :-

    ( PrevEnd == none
    -> Start = ETA
    ;  ( ETA > PrevEnd -> Start = ETA ; Start is PrevEnd + 1 )
    ),

    End is Start + UT + LT - 1,
    spt_seq(R, End, S).

% --- Delay
spt_delay([], 0).
spt_delay([(vessel(_,_,_,ETD,_,_),_,End)|R], D) :-
    Dep is End + 1,
    ( Dep > ETD -> L is Dep - ETD ; L = 0 ),
    spt_delay(R, D2),
    D is L + D2.
