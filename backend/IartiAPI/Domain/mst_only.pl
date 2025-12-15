% ---------- MST ONLY (NO MODULES, NO LIBS) ----------

mst_schedule(Vessels, Schedule, TotalDelay) :-
    mst_order(Vessels, Ordered),
    seq(Ordered, none, Schedule),
    delay(Schedule, TotalDelay).

% --- Minimum Slack Time ordering
mst_order(Vs, Ordered) :-
    findall(
        (Slack,V),
        (
            member(V, Vs),
            V = vessel(_,_,ETA,ETD,UT,LT),
            Slack is ETD - (ETA + UT + LT)
        ),
        Pairs
    ),
    sort(Pairs, Sorted),
    values(Sorted, Ordered).

values([], []).
values([(_,V)|R], [V|Vs]) :- values(R, Vs).

% --- Sequencing
seq([], _, []).
seq([vessel(D,N,ETA,ETD,UT,LT)|R], PrevEnd,
    [(vessel(D,N,ETA,ETD,UT,LT),Start,End)|S]) :-

    ( PrevEnd == none
    -> Start = ETA
    ;  ( ETA > PrevEnd -> Start = ETA ; Start is PrevEnd + 1 )
    ),

    End is Start + UT + LT - 1,
    seq(R, End, S).

% --- Delay
delay([], 0).
delay([(vessel(_,_,_,ETD,_,_),_,End)|R], D) :-
    Dep is End + 1,
    ( Dep > ETD -> L is Dep - ETD ; L = 0 ),
    delay(R, D2),
    D is L + D2.
