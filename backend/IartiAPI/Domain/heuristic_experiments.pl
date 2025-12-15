:- module(heuristic_experiments, [run_experiments/0]).

:- use_module(mst_only).
:- use_module(spt_only).
:- use_module(combined_only).
:- use_module(library(lists)).

% =========================================================
% DATASET — sequences of increasing size
% =========================================================

seq(1, [
    vessel(dock1,v1,1,10,2,1),
    vessel(dock1,v2,3,12,2,1),
    vessel(dock1,v3,5,15,3,1)
]).

seq(2, [
    vessel(dock1,v1,1,6,3,1),
    vessel(dock1,v2,2,7,3,1),
    vessel(dock1,v3,3,8,3,1),
    vessel(dock1,v4,4,9,3,1)
]).

seq(3, [
    vessel(dock1,a,1,12,4,1),
    vessel(dock1,b,1,10,3,1),
    vessel(dock1,c,1,8,2,1),
    vessel(dock1,d,1,14,5,1)
]).

seq(4, [
    vessel(dock1,a,1,20,6,2),
    vessel(dock1,b,2,8,1,1),
    vessel(dock1,c,3,9,1,1),
    vessel(dock1,d,4,10,1,1)
]).

seq(5, [
    vessel(dock1,a,1,5,3,1),
    vessel(dock1,b,2,6,3,1),
    vessel(dock1,c,3,7,3,1),
    vessel(dock1,d,4,8,3,1)
]).

seq(6, [
    vessel(dock1,a,1,20,2,1),
    vessel(dock1,b,2,6,2,1),
    vessel(dock1,c,3,7,2,1),
    vessel(dock1,d,4,25,3,1)
]).

seq(7, [
    vessel(dock1,v1,1,9,2,1),
    vessel(dock1,v2,2,14,3,2),
    vessel(dock1,v3,4,10,1,1),
    vessel(dock1,v4,5,20,4,2),
    vessel(dock1,v5,6,12,2,1)
]).

seq(8, [
    vessel(dock1,a,1,15,1,1),
    vessel(dock1,b,2,16,1,1),
    vessel(dock1,c,3,17,1,1),
    vessel(dock1,d,4,18,1,1),
    vessel(dock1,e,5,19,1,1),
    vessel(dock1,f,6,20,1,1)
]).

seq(9, [
    vessel(dock1,a,1,5,2,1),
    vessel(dock1,b,2,6,2,1),
    vessel(dock1,c,3,7,2,1),
    vessel(dock1,d,4,20,5,2)
]).

seq(10, [
    vessel(dock1,v1,1,8,2,1),
    vessel(dock1,v2,2,9,2,1),
    vessel(dock1,v3,3,10,2,1),
    vessel(dock1,v4,4,11,2,1),
    vessel(dock1,v5,5,12,2,1),
    vessel(dock1,v6,6,13,2,1),
    vessel(dock1,v7,7,14,2,1),
    vessel(dock1,v8,8,15,2,1),
    vessel(dock1,v9,9,16,2,1),
    vessel(dock1,v10,10,17,2,1)
]).

% =========================================================
% 20 VESSELS
% =========================================================

seq(20, [
    vessel(dock1,v1,1,10,2,1),
    vessel(dock1,v2,2,11,2,1),
    vessel(dock1,v3,3,12,2,1),
    vessel(dock1,v4,4,13,2,1),
    vessel(dock1,v5,5,14,2,1),
    vessel(dock1,v6,6,15,2,1),
    vessel(dock1,v7,7,16,2,1),
    vessel(dock1,v8,8,17,2,1),
    vessel(dock1,v9,9,18,2,1),
    vessel(dock1,v10,10,19,2,1),

    vessel(dock1,v11,1,25,3,2),
    vessel(dock1,v12,2,26,3,2),
    vessel(dock1,v13,3,27,3,2),
    vessel(dock1,v14,4,28,3,2),
    vessel(dock1,v15,5,29,3,2),
    vessel(dock1,v16,6,30,3,2),
    vessel(dock1,v17,7,31,3,2),
    vessel(dock1,v18,8,32,3,2),
    vessel(dock1,v19,9,33,3,2),
    vessel(dock1,v20,10,34,3,2)
]).

% =========================================================
% 30 VESSELS — STRESS TEST
% =========================================================

seq(30, [
    vessel(dock1,v1,1,10,2,1),
    vessel(dock1,v2,2,11,2,1),
    vessel(dock1,v3,3,12,2,1),
    vessel(dock1,v4,4,13,2,1),
    vessel(dock1,v5,5,14,2,1),
    vessel(dock1,v6,6,15,2,1),
    vessel(dock1,v7,7,16,2,1),
    vessel(dock1,v8,8,17,2,1),
    vessel(dock1,v9,9,18,2,1),
    vessel(dock1,v10,10,19,2,1),

    vessel(dock1,v11,1,20,3,2),
    vessel(dock1,v12,2,21,3,2),
    vessel(dock1,v13,3,22,3,2),
    vessel(dock1,v14,4,23,3,2),
    vessel(dock1,v15,5,24,3,2),
    vessel(dock1,v16,6,25,3,2),
    vessel(dock1,v17,7,26,3,2),
    vessel(dock1,v18,8,27,3,2),
    vessel(dock1,v19,9,28,3,2),
    vessel(dock1,v20,10,29,3,2),

    vessel(dock1,v21,1,35,4,2),
    vessel(dock1,v22,2,36,4,2),
    vessel(dock1,v23,3,37,4,2),
    vessel(dock1,v24,4,38,4,2),
    vessel(dock1,v25,5,39,4,2),
    vessel(dock1,v26,6,40,4,2),
    vessel(dock1,v27,7,41,4,2),
    vessel(dock1,v28,8,42,4,2),
    vessel(dock1,v29,9,43,4,2),
    vessel(dock1,v30,10,44,4,2)
]).

% =========================================================
% RUNNER
% =========================================================

run_experiments :-
    writeln('Seq | #V | MST | SPT | COMBINED'),
    writeln('--------------------------------'),
    forall(
        seq(N, Vessels),
        run_one(N, Vessels)
    ).

run_one(N, Vessels) :-
    length(Vessels, Count),
    mst_schedule(Vessels, _, Dm),
    spt_schedule(Vessels, _, Ds),
    combined_schedule(Vessels, _, Dc),
    format('~w    | ~w   | ~w   | ~w   | ~w~n',
           [N, Count, Dm, Ds, Dc]).
