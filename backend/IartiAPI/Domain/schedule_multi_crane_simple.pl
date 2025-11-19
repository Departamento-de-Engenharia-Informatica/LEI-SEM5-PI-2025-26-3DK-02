:- module(schedule_multi_crane_simple, [
    schedule_auto/3
]).

% =========================================================
%  MULTI-CRANE SIMPLES - SEM ERROS
% =========================================================
schedule_auto(SeqMulti, TotalDelay, MaxCranesUsed) :-
    format(user_error, '=== MULTI-CRANE SIMPLE START ===~n', []),
    
    % 1. Obter schedule single-crane
    schedule_per_dock(SingleSchedule),
    format(user_error, 'Single schedule: ~w~n', [SingleSchedule]),
    
    % 2. Achatar e converter para multi
    flatten_schedule_single(SingleSchedule, FlatSingle),
    convert_to_multi_sequence(FlatSingle, SeqMulti),
    
    % 3. Calcular métricas
    calculate_total_delay_simple(SeqMulti, TotalDelay),
    find_max_cranes_simple(SeqMulti, MaxCranesUsed),
    
    format(user_error, 'Multi-crane result - Delay: ~w, MaxCranes: ~w~n', [TotalDelay, MaxCranesUsed]).

% Converter single para multi (todos com 1 crane por enquanto)
convert_to_multi_sequence([], []).
convert_to_multi_sequence([(Vessel, Start, End)|Rest], [(Vessel, Start, End, 1)|MultiRest]) :-
    convert_to_multi_sequence(Rest, MultiRest).

% Calcular delay total simples
calculate_total_delay_simple([], 0).
calculate_total_delay_simple([(Vessel, _, End, _)|Rest], TotalDelay) :-
    Vessel = vessel(_, _, _, ETD, _, _),
    (End > ETD -> Delay is End - ETD ; Delay = 0),
    calculate_total_delay_simple(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% Encontrar máximo de cranes
find_max_cranes_simple([], 1).
find_max_cranes_simple([(_, _, _, Cranes)|Rest], Max) :-
    find_max_cranes_simple(Rest, MaxRest),
    Max is max(Cranes, MaxRest).

% Achatar schedule single
flatten_schedule_single([], []).
flatten_schedule_single([_Dock-Triplets-_Delay|Rest], AllTriplets) :-
    flatten_schedule_single(Rest, RestTriplets),
    append(Triplets, RestTriplets, AllTriplets).

% Calcular delay total single
calculate_total_delay_single([], 0).
calculate_total_delay_single([_Dock-_Triplets-Delay|Rest], TotalDelay) :-
    calculate_total_delay_single(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.