% =========================================================
%  AUTO SELECTION OF SCHEDULING ALGORITHM
% =========================================================


:- use_module(library(lists)).
:- use_module(library(statistics)).

% Algoritmos existentes
:- consult('schedule_by_minime_delay.pl').   % brute force (optimal)
:- consult('combined_only.pl').              % heurística
:- consult('generic_algorithm_vessels.pl').  % genético


% =========================================================
%  Entry point
% =========================================================

auto_schedule(Vessels, Options, Result) :-
    problem_size(Vessels, Size),
    time_limit(Options, TimeLimit),

    select_algorithm(Size, TimeLimit, Algorithm),

    run_algorithm(Algorithm, Vessels, Schedule, Delay, Time),

    Result = result{
        vvnId: VVNId,
        algorithm: Algorithm,
        schedule:  Schedule,
        delay:     Delay,
        time:      Time
    }.


% =========================================================
%  Problem analysis
% =========================================================

problem_size(Vessels, Size) :-
    length(Vessels, Size).

time_limit(Options, TimeLimit) :-
    (   get_dict(time_limit, Options, TimeLimit)
    ->  true
    ;   TimeLimit = 5
    ).


% =========================================================
%  Selection policy
% =========================================================

% Brute force (optimal)
select_algorithm(Size, _, optimal) :-
    Size =< 6, !.

% Heurística combinada
select_algorithm(Size, TimeLimit, combined) :-
    Size =< 15,
    TimeLimit >= 1, !.

% Genético
select_algorithm(_, _, genetic).


% =========================================================
%  Execution dispatcher
% =========================================================

run_algorithm(optimal, Vessels, Schedule, Delay, Time) :-
    measure_time(
        schedule_optimal_from_list(Vessels, Schedule, Delay),
        Time
    ).

run_algorithm(combined, Vessels, Schedule, Delay, Time) :-
    measure_time(
        combined_only:combined_schedule(Vessels, Schedule, Delay),
        Time
    ).

run_algorithm(genetic, Vessels, Schedule, Delay, Time) :-
    Params = params(50, 20, 2),
    measure_time(
        generic_algorithm_vessels:solve_dock_ga(
            Vessels, 1, 50, 20, 2, (Schedule, Delay)
        ),
        Time
    ).


% =========================================================
%  OPTIMAL (Brute Force) — versão SEM factos globais
% =========================================================

schedule_optimal_from_list(Vessels, Schedule, Delay) :-
    group_vessels_by_dock(Vessels, DockGroups),
    findall(Dock-Seq-DockDelay, (
        member(Dock-DockVessels, DockGroups),
        obtain_seq_shortest_dock_list(DockVessels, Seq, DockDelay)
    ), Schedule),
    total_delay(Schedule, Delay).


% =========================================================
%  Brute force por doca (lista pura)
% =========================================================

obtain_seq_shortest_dock_list(Vessels, BestSeq, BestDelay) :-
    findall(
        Delay-Seq,
        (
            permutation(Vessels, Seq),
            sequence_tmp(Seq, SeqTriplets),
            sum_delays(SeqTriplets, Delay)
        ),
        Results
    ),
    sort(Results, [BestDelay-BestSeq|_]).


% =========================================================
%  Auxiliares reutilizados (iguais ao brute force original)
% =========================================================

sequence_tmp(LV, SeqVessels) :-
    sequence_tmp_aux(0, LV, SeqVessels).

sequence_tmp_aux(_, [], []).
sequence_tmp_aux(PrevEnd,
    [vessel(Dock, Nome, ETA, ETD, UT, LT)|LV],
    [(vessel(Dock, Nome, ETA, ETD, UT, LT), Tin, Tend)|SeqVessels]
) :-
    ( ETA > PrevEnd -> Tin = ETA ; Tin is PrevEnd + 1 ),
    Tend is Tin + UT + LT,
    sequence_tmp_aux(Tend, LV, SeqVessels).


sum_delays([], 0).
sum_delays([(vessel(_,_,_,ETD,_,_),_,Tend)|R], Delay) :-
    Tdep is Tend,
    ( Tdep > ETD -> D is Tdep - ETD ; D = 0 ),
    sum_delays(R, DR),
    Delay is D + DR.


group_vessels_by_dock(Vessels, DockGroups) :-
    findall(Dock, member(vessel(Dock,_,_,_,_,_), Vessels), DocksDup),
    sort(DocksDup, Docks),
    findall(Dock-Vs, (
        member(Dock, Docks),
        findall(
            vessel(Dock,N,ETA,ETD,UT,LT),
            member(vessel(Dock,N,ETA,ETD,UT,LT), Vessels),
            Vs
        )
    ), DockGroups).


total_delay([], 0).
total_delay([_-_-D|R], Total) :-
    total_delay(R, RTotal),
    Total is D + RTotal.


% =========================================================
%  Time measurement
% =========================================================

measure_time(Goal, TimeSeconds) :-
    statistics(walltime, [_|_]),
    call(Goal),
    statistics(walltime, [_|[TimeMs]]),
    TimeSeconds is TimeMs / 1000.
