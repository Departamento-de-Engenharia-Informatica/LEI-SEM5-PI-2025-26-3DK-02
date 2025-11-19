:- module(schedule_multi_crane, [
    schedule_auto/3,
    compare_strategies/1,
    schedule_multi_crane/2
]).

:- use_module(library(lists)).

% =========================================================
%  PREDICADO PRINCIPAL: Agendamento automático single -> multi
% =========================================================
schedule_auto(SeqMulti, TotalDelay, MaxCranesUsed) :-
    format(user_error, '=== STARTING SCHEDULE_AUTO ===~n', []),
    
    % Fase 1: Tentar com single crane
    schedule_per_dock(SingleSchedule),
    format(user_error, 'Single schedule obtained~n', []),
    calculate_total_delay_single(SingleSchedule, SingleDelay),
    format(user_error, 'Single delay: ~w~n', [SingleDelay]),
    
    (SingleDelay =:= 0 ->
        % Se single crane resolve, usar resultado
        format(user_error, 'Using single crane solution (zero delay)~n', []),
        flatten_schedule_single(SingleSchedule, SeqMulti),
        TotalDelay = 0,
        MaxCranesUsed = 1
    ;
        % Caso contrário, tentar multi-crane
        format(user_error, 'Single crane has delays, trying multi-crane~n', []),
        schedule_multi_crane_fallback(SingleSchedule, SeqMulti, TotalDelay, MaxCranesUsed)
    ).

% =========================================================
%  Fallback para multi-crane quando single tem delays
% =========================================================
schedule_multi_crane_fallback(SingleSchedule, SeqMulti, TotalDelay, MaxCranesUsed) :-
    % Converter schedule single para formato multi
    single_to_multi_schedule(SingleSchedule, MultiSchedule),
    
    % Aplicar multi-crane em vessels com delay
    apply_multi_crane_to_delayed(MultiSchedule, ImprovedSchedule),
    
    flatten_schedule_multi(ImprovedSchedule, SeqMulti),
    calculate_total_delay_multi(ImprovedSchedule, TotalDelay),
    find_max_cranes_used(ImprovedSchedule, MaxCranesUsed).

% =========================================================
%  Converter schedule single para multi
% =========================================================
single_to_multi_schedule([], []).
single_to_multi_schedule([Dock-Triplets-Delay|Rest], [Dock-Triplets-Delay-1|RestMulti]) :-
    single_to_multi_schedule(Rest, RestMulti).

% =========================================================
%  Aplicar multi-crane apenas a vessels com delay
% =========================================================
apply_multi_crane_to_delayed([], []).
apply_multi_crane_to_delayed([Dock-Triplets-Delay-Cranes|Rest], 
                            [Dock-NewTriplets-NewDelay-NewCranes|ImprovedRest]) :-
    improve_dock_schedule(Triplets, NewTriplets, NewDelay, NewCranes),
    apply_multi_crane_to_delayed(Rest, ImprovedRest).

% Melhorar schedule de uma doca
improve_dock_schedule(Triplets, NewTriplets, NewDelay, MaxCranes) :-
    findall(NewVessel, (
        member((Vessel, Start, End), Triplets),
        Vessel = vessel(_, _, _, ETD, UT, LT),
        (End > ETD -> 
            % Tem delay, tentar multi-crane
            find_best_crane_allocation(Vessel, Start, NewStart, NewEnd, CranesUsed),
            NewVessel = (Vessel, NewStart, NewEnd, CranesUsed)
        ;
            % Sem delay, manter single crane
            NewVessel = (Vessel, Start, End, 1)
        )
    ), NewTriplets),
    
    calculate_delay_triplets_multi(NewTriplets, NewDelay),
    find_max_cranes_triplets(NewTriplets, MaxCranes).

% CORREÇÃO: Encontrar melhor alocação de cranes para um vessel com delay
find_best_crane_allocation(Vessel, OriginalStart, BestStart, BestEnd, BestCranes) :-
    Vessel = vessel(Dock, Name, ETA, ETD, UT, LT),
    TotalWork = UT + LT,
    format(user_error, 'Optimizing vessel ~w at dock ~w (Work: ~w, ETD: ~w)~n', [Name, Dock, TotalWork, ETD]),
    
    findall((Delay, Cranes, StartTime, EndTime), (
        between(1, 3, Cranes),
        WorkTime is max(1, ceil(TotalWork / Cranes)), % Garantir pelo menos 1
        StartTime is max(OriginalStart, ETA),
        EndTime is StartTime + WorkTime - 1,
        DepartureTime is EndTime + 1,
        Delay is max(0, DepartureTime - ETD),
        format(user_error, '  Cranes: ~w, WorkTime: ~w, Start: ~w, End: ~w, Delay: ~w~n', [Cranes, WorkTime, StartTime, EndTime, Delay])
    ), Solutions),
    
    (Solutions \= [] ->
        sort(Solutions, Sorted),
        Sorted = [(BestDelay, BestCranes, BestStart, BestEnd)|_],
        format(user_error, '  BEST: ~w cranes, delay ~w (reduction: ~w)~n', [BestCranes, BestDelay, BestDelay])
    ;
        % Fallback: manter original com 1 crane
        format(user_error, '  No better solution, using fallback~n', []),
        BestStart = OriginalStart,
        BestEnd = OriginalStart + TotalWork - 1,
        BestCranes = 1
    ).

% =========================================================
%  CÁLCULOS DE DELAY E CRANES
% =========================================================

% Delay para schedule single
calculate_total_delay_single([], 0).
calculate_total_delay_single([_Dock-_Triplets-Delay|Rest], TotalDelay) :-
    calculate_total_delay_single(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% Delay para schedule multi
calculate_total_delay_multi([], 0).
calculate_total_delay_multi([_Dock-_Triplets-Delay-_Cranes|Rest], TotalDelay) :-
    calculate_total_delay_multi(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

calculate_delay_triplets_multi([], 0).
calculate_delay_triplets_multi([(Vessel, _, End, _)|Rest], TotalDelay) :-
    Vessel = vessel(_, _, _, ETD, _, _),
    Tdep is End + 1,
    Delay is max(0, Tdep - ETD),
    calculate_delay_triplets_multi(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% Encontrar máximo de cranes usados
find_max_cranes_used([], 1).
find_max_cranes_used([_Dock-_Triplets-_Delay-Cranes|Rest], Max) :-
    find_max_cranes_used(Rest, MaxRest),
    Max is max(Cranes, MaxRest).

find_max_cranes_triplets([], 1).
find_max_cranes_triplets([(_, _, _, Cranes)|Rest], Max) :-
    find_max_cranes_triplets(Rest, MaxRest),
    Max is max(Cranes, MaxRest).

% =========================================================
%  FLATTEN SCHEDULES
% =========================================================

flatten_schedule_single([], []).
flatten_schedule_single([_Dock-Triplets-_Delay|Rest], AllTriplets) :-
    flatten_schedule_single(Rest, RestTriplets),
    append(Triplets, RestTriplets, AllTriplets).

flatten_schedule_multi([], []).
flatten_schedule_multi([_Dock-Triplets-_Delay-_Cranes|Rest], AllTriplets) :-
    flatten_schedule_multi(Rest, RestTriplets),
    append(Triplets, RestTriplets, AllTriplets).

% =========================================================
%  COMPARAÇÃO DE ESTRATÉGIAS
% =========================================================
compare_strategies(comparison{
        single_crane: strategy{
            total_delay: DelaySingle,
            crane_hours: HoursSingle,
            max_cranes_used: 1,
            schedule: SingleSched
        },
        multi_crane: strategy{
            total_delay: DelayMulti, 
            crane_hours: HoursMulti,
            max_cranes_used: MaxMulti,
            schedule: MultiSched
        }
    }) :-
    % Obter agendamento single-crane
    schedule_per_dock(SingleSched),
    calculate_total_delay_single(SingleSched, DelaySingle),
    calculate_crane_hours_single(SingleSched, HoursSingle),

    % Obter agendamento multi-crane
    schedule_auto(SeqAuto, DelayMulti, MaxMulti),
    multi_schedule_from_sequence(SeqAuto, MultiSched),
    calculate_crane_hours_multi(MultiSched, HoursMulti).

% Converter sequência para schedule multi
multi_schedule_from_sequence(SeqAuto, MultiSched) :-
    findall(Dock-Triplets-Delay-Cranes, (
        % Agrupar por dock
        findall((Vessel, Start, End, Cranes), (
            member((Vessel, Start, End, Cranes), SeqAuto),
            Vessel = vessel(Dock, _, _, _, _, _)
        ), Triplets),
        Triplets \= [],
        calculate_delay_triplets_multi(Triplets, Delay),
        find_max_cranes_triplets(Triplets, Cranes)
    ), MultiSched).

% Cálculo de horas de crane
calculate_crane_hours_single([], 0).
calculate_crane_hours_single([_Dock-Triplets-_Delay|Rest], Hours) :-
    calculate_triplets_hours_single(Triplets, DockHours),
    calculate_crane_hours_single(Rest, RestHours),
    Hours is DockHours + RestHours.

calculate_triplets_hours_single([], 0).
calculate_triplets_hours_single([(_, Start, End)|Rest], Hours) :-
    HoursThis is End - Start + 1,
    calculate_triplets_hours_single(Rest, RestHours),
    Hours is HoursThis + RestHours.

calculate_crane_hours_multi([], 0).
calculate_crane_hours_multi([_Dock-Triplets-_Delay-_Cranes|Rest], Hours) :-
    calculate_triplets_hours_multi(Triplets, DockHours),
    calculate_crane_hours_multi(Rest, RestHours),
    Hours is DockHours + RestHours.

calculate_triplets_hours_multi([], 0).
calculate_triplets_hours_multi([(_, Start, End, Cranes)|Rest], Hours) :-
    HoursThis is (End - Start + 1) * Cranes,
    calculate_triplets_hours_multi(Rest, RestHours),
    Hours is HoursThis + RestHours.

% =========================================================
%  COMPATIBILIDADE
% =========================================================
schedule_multi_crane(SingleSchedule, MultiSchedule) :-
    single_to_multi_schedule(SingleSchedule, MultiSchedule).