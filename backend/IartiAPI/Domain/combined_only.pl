:- module(combined_only, [combined_schedule/3]).

% =========================================================
% Heurística Combinada
% Score = 2*ETD - ETA - (UT + LT)
% =========================================================

combined_schedule(Vessels, Schedule, TotalDelay) :-
    combined_order(Vessels, Ordered),
    seq_combined(Ordered, none, Schedule),
    delay_combined(Schedule, TotalDelay).

% ---------------------------------------------------------
% Ordering
% ---------------------------------------------------------
combined_order(Vs, Ordered) :-
    findall(
        (Score, V),
        (
            member(V, Vs),
            V = vessel(_,_,ETA,ETD,UT,LT),
            Score is 2*ETD - ETA - (UT + LT)
        ),
        Pairs
    ),
    sort(Pairs, Sorted),
    values_combined(Sorted, Ordered).

values_combined([], []).
values_combined([(_,V)|R], [V|Vs]) :-
    values_combined(R, Vs).

% ---------------------------------------------------------
% Sequencing
% ---------------------------------------------------------
seq_combined([], _, []).
seq_combined(
    [vessel(D,N,ETA,ETD,UT,LT)|Rest],
    PrevEnd,
    [(vessel(D,N,ETA,ETD,UT,LT), Start, End)|Seq]
) :-
    ( PrevEnd == none
    -> Start = ETA
    ;  ( ETA > PrevEnd -> Start = ETA ; Start is PrevEnd + 1 )
    ),
    End is Start + UT + LT - 1,
    seq_combined(Rest, End, Seq).

% ---------------------------------------------------------
% Delay calculation
% ---------------------------------------------------------
delay_combined([], 0).
delay_combined([(vessel(_,_,_,ETD,_,_),_,End)|R], D) :-
    Dep is End + 1,
    ( Dep > ETD -> L is Dep - ETD ; L = 0 ),
    delay_combined(R, D2),
    D is L + D2.
% =========================================================
% Medição do tempo de computação (Heurística Combinada) 
% =========================================================
    combined_with_time(Vessels, Schedule, Delay, Time) :-
    measure_time(
        combined_schedule(Vessels, Schedule, Delay),
        Time
    ).

measure_time(Goal, TimeSeconds) :-
    statistics(walltime, [_|_]),
    call(Goal),
    statistics(walltime, [_|[TimeMs]]),
    TimeSeconds is TimeMs / 1000.

