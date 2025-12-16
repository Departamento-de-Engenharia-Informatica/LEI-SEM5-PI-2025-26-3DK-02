
:- consult('schedule_by_minime_delay.pl').
:- consult('combined_only.pl').
:- consult('generic_algorithm_vessels.pl').

:- use_module(library(statistics)).


auto_schedule(Vessels, Options, Result) :-
    problem_size(Vessels, Size),
    time_limit(Options, TimeLimit),

    select_algorithm(Size, TimeLimit, Algorithm),

    run_algorithm(Algorithm, Vessels, Schedule, Delay, Time),

    Result = result{
        algorithm: Algorithm,
        schedule:  Schedule,
        delay:     Delay,
        time:      Time
    }.

/* ---------------------------------------------------------
   Problem analysis
   --------------------------------------------------------- */

problem_size(Vessels, Size) :-
    length(Vessels, Size).

time_limit(Options, TimeLimit) :-
    (   get_dict(time_limit, Options, TimeLimit)
    ->  true
    ;   TimeLimit = 5    % default 5 seconds
    ).

/* ---------------------------------------------------------
   Selection policy
   --------------------------------------------------------- */

select_algorithm(Size, _, optimal) :-
    Size =< 6, !.

select_algorithm(Size, TimeLimit, combined) :-
    Size =< 15,
    TimeLimit >= 1, !.

select_algorithm(_, _, genetic).

/* ---------------------------------------------------------
   Execution dispatcher
   --------------------------------------------------------- */

run_algorithm(optimal, Vessels, Schedule, Delay, Time) :-
    measure_time(
        schedule_per_dock(Vessels, Schedule, Delay),
        Time
    ).

run_algorithm(combined, Vessels, Schedule, Delay, Time) :-
    measure_time(
        combined_schedule(Vessels, Schedule, Delay),
        Time
    ).

run_algorithm(genetic, Vessels, Schedule, Delay, Time) :-
    Params = params(50, 20, 2),
    measure_time(
        solve_dock_ga(Vessels, 1, 50, 20, 2, (Schedule, Delay)),
        Time
    ).

/* ---------------------------------------------------------
   Time measurement
   --------------------------------------------------------- */

measure_time(Goal, TimeSeconds) :-
    statistics(walltime, [_|_]),
    call(Goal),
    statistics(walltime, [_|[TimeMs]]),
    TimeSeconds is TimeMs / 1000.
