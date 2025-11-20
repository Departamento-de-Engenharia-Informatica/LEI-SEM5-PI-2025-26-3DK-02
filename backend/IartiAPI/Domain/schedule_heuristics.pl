:- module(schedule_heuristics, [
    heuristic_per_dock/4,
    heuristic_all_docks/5,
    run_heuristics_experiment/4,
    generate_random_vessels/3
]).

:- use_module(library(lists)).

% -------------------------
% Utility: fetch vessels for a dock (from dynamic vessel/6)
% -------------------------
vessels_for_dock(Dock, Vs) :-
    findall(vessel(Dock, Name, ETA, ETD, UT, LT),
            vessel(Dock, Name, ETA, ETD, UT, LT),
            Vs).

% -------------------------
% Sequence builder (reuse your sequence_tmp)
% expecting input list of vessel(...) terms
% -------------------------
sequence_tmp(LV, SeqVessels) :-
    sequence_tmp_aux(0, LV, SeqVessels).

sequence_tmp_aux(_, [], []).
sequence_tmp_aux(PrevEnd, [vessel(Dock, Nome, ETA, ETD, UT, LT)|LV],
                  [(vessel(Dock, Nome, ETA, ETD, UT, LT), Tin, Tend)|SeqVessels]) :-
    ((ETA > PrevEnd, !, Tin is ETA); Tin is PrevEnd + 1),
    Tend is Tin + UT + LT - 1,
    sequence_tmp_aux(Tend, LV, SeqVessels).

% sum_delays reuse
sum_delays([], 0).
sum_delays([(vessel(_, _, _, ETD, _, _), _, Tend)|SeqTmp], Delay) :-
    Tdep is Tend + 1,
    ((Tdep > ETD, !, RA is Tdep - ETD); RA is 0),
    sum_delays(SeqTmp, RR),
    Delay is RA + RR.

% -------------------------
% Heuristics: ordering factories (return ordered list of vessel(...) terms)
% -------------------------

% EAT: sort by ETA ascending
order_eat(Vessels, Ordered) :-
    findall((ETA,V), (member(V, Vessels), V = vessel(_,_,ETA,_,_,_)), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

% EDT: sort by ETD ascending
order_edt(Vessels, Ordered) :-
    findall((ETD,V), (member(V, Vessels), V = vessel(_,_,_,ETD,_,_)), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

% SPT: sort by processing time (UT+LT) ascending
order_spt(Vessels, Ordered) :-
    findall((P,V), (member(V,Vessels), V=vessel(_,_,_,_,UT,LT), P is UT+LT), Pairs),
    sort(0, @=<, Pairs, Sorted), % stable sort
    pairs_values(Sorted, Ordered).

% MST: min slack = ETD - (ETA + UT + LT)
order_mst(Vessels, Ordered) :-
    findall((Slack,V), (member(V,Vessels), V=vessel(_,_,ETA,ETD,UT,LT), Slack is ETD - (ETA + UT + LT)), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

% Combined heuristic: weighted score: w1*normalized_ETD + w2*processing + w3*ETA
% We'll implement a simple score: score = 2*(ETD) - (UT+LT) - ETA  (higher priority -> lower score)
order_combined(Vessels, Ordered) :-
    findall((Score,V), (
        member(V,Vessels),
        V = vessel(_,_,ETA,ETD,UT,LT),
        Score is ETD*2 - (UT+LT) - ETA
    ), Pairs),
    sort(Pairs, Sorted),
    pairs_values(Sorted, Ordered).

% -------------------------
% Dynamic SPT / MST (only choose among available after prev end)
% - If no available vessels at PrevEnd, pick vessel with smallest ETA (next arrival)
% -------------------------
order_spt_dynamic(Vessels, Ordered) :-
    order_dynamic(Vessels, spt, Ordered).

order_mst_dynamic(Vessels, Ordered) :-
    order_dynamic(Vessels, mst, Ordered).

order_dynamic(Vessels, Type, Ordered) :-
    order_dynamic_aux(0, Vessels, Type, [], Ordered).

order_dynamic_aux(_, [], _, Acc, Ordered) :-
    reverse(Acc, Ordered).
order_dynamic_aux(PrevEnd, Vs, Type, Acc, Ordered) :-
    findall(V, (
        member(V, Vs),
        V = vessel(_,_,ETA,_,_,_),
        ETA =< PrevEnd + 1
    ), Available),
    ( Available \= [] ->
        select_best_from(Available, Type, Best)
    ;
        % none available -> choose next arriving (min ETA)
        findall((ETAV, Vv), (member(Vv, Vs), Vv=vessel(_,_,ETAV,_,_,_), ETAV is ETAV), PairsTemp),
        % simpler: use sort by ETA:
        findall((ETA,Vv), (member(Vv, Vs), Vv=vessel(_,_,ETA,_,_,_)), Pairs),
        sort(Pairs, Sorted),
        Sorted = [(_,Best)|_]
    ),
    % append Best to Acc, remove from Vs and compute new PrevEnd via sequence_tmp for 1 element
    select(Best, Vs, Rest),
    sequence_tmp([Best], [(Best, Tin, Tend)]),
    order_dynamic_aux(Tend, Rest, Type, [Best|Acc], Ordered).

select_best_from(Available, spt, Best) :-
    map_list_to_pairs(proc_time, Available, P), keysort(P, PS), PS = [(_K,Best)|_].
select_best_from(Available, mst, Best) :-
    map_list_to_pairs(slack_time, Available, P), keysort(P, PS), PS = [(_K,Best)|_].

proc_time(V, PT) :- V = vessel(_,_,_,_,UT,LT), PT is UT+LT.
slack_time(V, Slack) :- V = vessel(_,_,ETA,ETD,UT,LT), Slack is ETD - (ETA + UT + LT).

% -------------------------
% Per-dock heuristic wrapper: heuristic_per_dock(HeurType, Dock, SeqTriplets, Delay)
% HeurType ∈ {eat, edt, spt, mst, combined, spt_dynamic, mst_dynamic}
% -------------------------
heuristic_per_dock(HeurType, Dock, SeqTriplets, Delay) :-
    vessels_for_dock(Dock, Vs),
    ( Vs = [] ->
        SeqTriplets = [], Delay = 0
    ;
        pick_order(HeurType, Vs, Ordered),
        sequence_tmp(Ordered, SeqTriplets),
        sum_delays(SeqTriplets, Delay)
    ).

pick_order(eat, Vs, Ordered) :- order_eat(Vs, Ordered).
pick_order(edt, Vs, Ordered) :- order_edt(Vs, Ordered).
pick_order(spt, Vs, Ordered) :- order_spt(Vs, Ordered).
pick_order(mst, Vs, Ordered) :- order_mst(Vs, Ordered).
pick_order(combined, Vs, Ordered) :- order_combined(Vs, Ordered).
pick_order(spt_dynamic, Vs, Ordered) :- order_spt_dynamic(Vs, Ordered).
pick_order(mst_dynamic, Vs, Ordered) :- order_mst_dynamic(Vs, Ordered).

% -------------------------
% Run heuristics across all docks: heuristic_all_docks(HeurType, Schedule, TotalDelay, TimeStart, TimeEnd)
% Schedule: list Dock-SeqTriplets-Delay
% -------------------------
heuristic_all_docks(HeurType, Schedule, TotalDelay, Tstart, Tend) :-
    get_time(Tstart),
    findall(Dock, (vessel(Dock,_,_,_,_,_)), Dups),
    list_to_set(Dups, Docks),
    findall(Dock-Seq-Delay, (
        member(Dock, Docks),
        heuristic_per_dock(HeurType, Dock, Seq, Delay)
    ), Schedule),
    total_delay(Schedule, TotalDelay),
    get_time(Tend).

total_delay([], 0).
total_delay([_-_-D|Rest], Sum) :-
    total_delay(Rest, R),
    Sum is D + R.

% -------------------------
% EXPERIMENT HARNESS
% run_heuristics_experiment(+HeuristicsList, +Instances, +VesselsPerInstance, -Results)
% HeuristicsList = [eat, edt, spt, mst, combined, spt_dynamic, mst_dynamic]
% Instances = number of random datasets to generate (>=10 recommended)
% VesselsPerInstance = number of vessels for each instance (e.g., 10 for dataset of 10 sequences)
% Results = list of dicts with metrics
% -------------------------
run_heuristics_experiment(Heuristics, Instances, VPer, Results) :-
    run_heuristics_experiment(Heuristics, Instances, VPer, 1, [], Results).

run_heuristics_experiment(_, N, _, I, Acc, Acc) :- I > N, !.
run_heuristics_experiment(Heurs, N, VPer, I, Acc, Results) :-
    format(user_error, '--- Instance ~w / ~w ---~n', [I,N]),
    retractall(vessel(_,_,_,_,_,_)),
    % generate random dataset for this instance
    generate_random_vessels(VPer, 1, Vs), % seed 1 keeps results repeatable; change seed as needed
    assert_all_vessels(Vs),
    % evaluate heuristics
    findall(R, (
        member(H, Heurs),
        heuristic_all_docks(H, Sched, Delay, T0, T1),
        Time is T1 - T0,
        R = _{heuristic:H, total_delay:Delay, time:Time}
    ), InstanceResults),
    I2 is I + 1,
    append(Acc, [InstanceResults], Acc2),
    run_heuristics_experiment(Heurs, N, VPer, I2, Acc2, Results).

% -------------------------
% Random dataset generator (simple deterministic-ish generator)
% generate_random_vessels(+N, +Seed, -ListOfVessels)
% For larger tests, use larger time windows and random processing times
% -------------------------
generate_random_vessels(N, Seed, Vessels) :-
    % simple pattern: multiple docks 'D1','D2'... distribute
    generate_random_vessels(N, Seed, 1, [], Vessels).

generate_random_vessels(N, _Seed, I, Acc, Acc) :- I > N, !.
generate_random_vessels(N, Seed, I, Acc, Vessels) :-
    % compute some pseudo-random but deterministic parameters
    DockIndex is ((I - 1) mod 5) + 1,
    atomic_list_concat(['Dock', DockIndex], Dock),
    Name = I,
    % ETA spacing every 2..6 hours
    BaseETA is I * 2,
    ETA is BaseETA mod 168,
    % ETD desired departure some hours after ETA
    ETD is ETA + (10 + (I mod 24)),
    UT is  max(0, 1 + (I mod 12)), % unload time
    LT is max(0, 1 + ((I*2) mod 12)),
    V = vessel(Dock, Name, ETA, ETD, UT, LT),
    I2 is I + 1,
    append(Acc, [V], Acc2),
    generate_random_vessels(N, Seed, I2, Acc2, Vessels).

% -------------------------
% Helpers: assert_all_vessels/1 (reused)
% -------------------------
assert_all_vessels([]).
assert_all_vessels([V|Vs]) :-
    assertz(V),
    assert_all_vessels(Vs).
