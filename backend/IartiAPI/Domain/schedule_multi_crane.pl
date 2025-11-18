% =========================================================
%  MÓDULO DE AGENDAMENTO MULTI-CRANE (CORRIGIDO)
% =========================================================

:- use_module(library(lists)).
:- dynamic multi_crane_schedule/4.

% =========================================================
%  PREDICADO PRINCIPAL: Agendamento Automático Multi-Crane
% =========================================================

schedule_auto(SeqAuto, TotalDelay, MaxCranesUsed) :-
    % 1. Tenta single-crane primeiro
    findall(vessel(Dock, Nome, ETA, ETD, UT, LT),
            vessel(Dock, Nome, ETA, ETD, UT, LT), Vessels),
    format(user_error, 'ALL VESSELS: ~w~n', [Vessels]),
    
    group_vessels_by_dock(Vessels, DockGroups),
    format(user_error, 'DOCK GROUPS: ~w~n', [DockGroups]),
    
    % Calcula schedule single-crane
    findall(Dock-Seq-Delay, (
        member(Dock-Vs, DockGroups),
        obtain_seq_shortest_dock(Vs, Seq, Delay)
    ), SingleSchedule),
    format(user_error, 'SINGLE SCHEDULE: ~w~n', [SingleSchedule]),
    
    % Verifica se há delays
    total_delay(SingleSchedule, TotalDelaySingle),
    format(user_error, 'SINGLE DELAY: ~w~n', [TotalDelaySingle]),
    
    (TotalDelaySingle =:= 0 ->
        format(user_error, 'USING SINGLE-CRANE (no delays)~n', []),
        flatten_schedule(SingleSchedule, SeqAuto),
        MaxCranesUsed = 1,
        TotalDelay = 0
    ;
        format(user_error, 'USING MULTI-CRANE (delays found)~n', []),
        multi_crane_scheduling(DockGroups, MultiSchedule, TotalDelay, MaxCranesUsed),
        flatten_schedule_multi(MultiSchedule, SeqAuto)
    ),
    format(user_error, 'FINAL: TotalDelay=~w, MaxCranes=~w~n', [TotalDelay, MaxCranesUsed]).

% =========================================================
%  LÓGICA MULTI-CRANE CORRIGIDA
% =========================================================

% multi_crane_scheduling/3: Agenda com múltiplos cranes quando necessário
multi_crane_scheduling(DockGroups, MultiSchedule, TotalDelay, MaxCranesUsed) :-
    findall(Dock-SeqMulti-Delay-CranesUsed, (
        member(Dock-Vs, DockGroups),
        multi_crane_for_dock(Vs, SeqMulti, Delay, CranesUsed)
    ), MultiSchedule),
    format(user_error, 'MULTI SCHEDULE: ~w~n', [MultiSchedule]),
    
    % Calcula métricas globais
    total_delay_multi(MultiSchedule, TotalDelay),
    max_cranes_used(MultiSchedule, MaxCranesUsed).

% multi_crane_for_dock/4: Agenda vessels de uma doca com multi-crane
multi_crane_for_dock(Vessels, SeqMulti, TotalDelay, MaxCranesUsed) :-
    format(user_error, 'Processing dock with vessels: ~w~n', [Vessels]),
    
    % Ordena vessels por ETA (prioridade de chegada)
    predsort(compare_eta, Vessels, SortedVessels),
    format(user_error, 'Sorted vessels: ~w~n', [SortedVessels]),
    
    % Inicializa estado dos cranes
    initialize_cranes(3, CraneStates), % Assume máximo 3 cranes por doca
    format(user_error, 'Initial crane states: ~w~n', [CraneStates]),
    
    % Agenda vessels com alocação dinâmica de cranes
    schedule_with_cranes(SortedVessels, CraneStates, [], Scheduled, 0, TotalDelay, 0, MaxCranesUsed),
    format(user_error, 'Scheduled: ~w~n', [Scheduled]),
    
    % Ordena resultado por tempo de início
    predsort(compare_start_time, Scheduled, SeqMulti),
    format(user_error, 'Final sequence: ~w~n', [SeqMulti]).

% =========================================================
%  ALOCAÇÃO DINÂMICA DE CRANES CORRIGIDA
% =========================================================

% schedule_with_cranes/8: Agenda vessels com alocação dinâmica de cranes
schedule_with_cranes([], _, Scheduled, Scheduled, TotalDelay, TotalDelay, MaxUsed, MaxUsed).
schedule_with_cranes([Vessel|Rest], CraneStates, CurrentScheduled, FinalScheduled, 
                     AccDelay, TotalDelay, CurrentMax, FinalMax) :-
    vessel(Dock, Name, ETA, ETD, UT, LT) = Vessel,
    format(user_error, 'Scheduling vessel: ~w at ETA=~w~n', [Name, ETA]),
    
    % Encontra o crane disponível mais cedo
    find_earliest_available_crane(CraneStates, ETA, CraneId, StartTime, UpdatedCraneStates),
    format(user_error, '  Crane ~w available at ~w~n', [CraneId, StartTime]),
    
    % Calcula tempo de fim e delay
    EndTime is StartTime + UT + LT,
    (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0),
    format(user_error, '  Operation: ~w-~w, Delay=~w~n', [StartTime, EndTime, Delay]),
    
    % Atualiza estado do crane
    update_crane_state(UpdatedCraneStates, CraneId, EndTime, NewCraneStates),
    format(user_error, '  Updated crane states: ~w~n', [NewCraneStates]),
    
    % Calcula número de cranes usados simultaneamente neste momento
    count_cranes_in_use(NewCraneStates, StartTime, CranesInUse),
    NewMax is max(CurrentMax, CranesInUse),
    format(user_error, '  Cranes in use: ~w, NewMax=~w~n', [CranesInUse, NewMax]),
    
    % Adiciona vessel agendado
    NewScheduled = [(Vessel, StartTime, EndTime, [CraneId])|CurrentScheduled],
    
    % Continua com o resto
    NewAccDelay is AccDelay + Delay,
    schedule_with_cranes(Rest, NewCraneStates, NewScheduled, FinalScheduled, 
                        NewAccDelay, TotalDelay, NewMax, FinalMax).

% CORREÇÃO: find_earliest_available_crane/5 sem sort/2 problemático
find_earliest_available_crane(CraneStates, ETA, CraneId, StartTime, UpdatedStates) :-
    findall(Time-CId, 
            (nth1(CId, CraneStates, State), 
             crane_available_at(State, ETA, Time),
             number(Time)), % GARANTE que Time está instanciado
            AvailableTimes),
    format(user_error, '  Available cranes: ~w~n', [AvailableTimes]),
    
    (AvailableTimes = [] ->
        % Nenhum crane disponível - usa o que fica disponível mais cedo
        format(user_error, '  No cranes available, finding earliest~n', []),
        find_earliest_crane(CraneStates, CraneId, StartTime, UpdatedStates)
    ;
        % CORREÇÃO: Encontrar mínimo sem sort/2 problemático
        find_min_pair(AvailableTimes, MinTime, MinCId),
        CraneId = MinCId,
        StartTime = MinTime,
        UpdatedStates = CraneStates,
        format(user_error, '  Selected crane ~w at time ~w~n', [CraneId, StartTime])
    ).

% CORREÇÃO: Encontrar o par mínimo manualmente
find_min_pair([Time-CId], Time, CId).
find_min_pair([Time1-CId1|Rest], MinTime, MinCId) :-
    find_min_pair(Rest, RestTime, RestCId),
    (Time1 < RestTime -> 
        MinTime = Time1, MinCId = CId1
    ; 
        MinTime = RestTime, MinCId = RestCId
    ).

% crane_available_at/3: Verifica se crane está disponível num tempo
crane_available_at(available, ETA, ETA). % Disponível imediatamente no ETA
crane_available_at(busy_until(FreeTime), ETA, AvailableTime) :-
    AvailableTime is max(ETA, FreeTime).

% CORREÇÃO: find_earliest_crane/4 sem sort/2 problemático
find_earliest_crane(CraneStates, CraneId, StartTime, UpdatedStates) :-
    findall(Time-CId,
            (nth1(CId, CraneStates, State), 
             crane_free_time(State, Time),
             number(Time)), % GARANTE que Time está instanciado
            FreeTimes),
    format(user_error, '  Free times: ~w~n', [FreeTimes]),
    
    (FreeTimes = [] ->
        % Fallback: usa crane 1 com ETA
        format(user_error, '  No free cranes, using fallback~n', []),
        CraneId = 1,
        StartTime = ETA, % Usa ETA como fallback
        replace_nth(1, CraneStates, busy_until(StartTime), UpdatedStates)
    ;
        find_min_pair(FreeTimes, EarliestTime, EarliestCId),
        CraneId = EarliestCId,
        StartTime = EarliestTime,
        replace_nth(CraneId, CraneStates, busy_until(StartTime), UpdatedStates)
    ).

crane_free_time(available, 0). % Disponível imediatamente
crane_free_time(busy_until(Time), Time).

% =========================================================
%  GESTÃO DE ESTADO DOS CRANES
% =========================================================

% initialize_cranes/2: Inicializa N cranes como disponíveis
initialize_cranes(N, CraneStates) :-
    length(CraneStates, N),
    maplist(=(available), CraneStates).

% update_crane_state/4: Atualiza estado do crane após uso
update_crane_state(States, CraneId, EndTime, NewStates) :-
    replace_nth(CraneId, States, busy_until(EndTime), NewStates).

% replace_nth/4: Substitui elemento numa posição
replace_nth(1, [_|T], X, [X|T]).
replace_nth(N, [H|T], X, [H|R]) :-
    N > 1,
    N1 is N - 1,
    replace_nth(N1, T, X, R).

% count_cranes_in_use/3: Conta cranes em uso num determinado tempo
count_cranes_in_use(States, Time, Count) :-
    include(crane_in_use(Time), States, InUse),
    length(InUse, Count).

crane_in_use(Time, busy_until(FreeTime)) :- Time < FreeTime.
crane_in_use(_, available) :- fail.

% =========================================================
%  COMPARAÇÕES E UTILITÁRIOS
% =========================================================

% Comparação por ETA
compare_eta(<, vessel(_,_,ETA1,_,_,_), vessel(_,_,ETA2,_,_,_)) :- ETA1 < ETA2.
compare_eta(>, vessel(_,_,ETA1,_,_,_), vessel(_,_,ETA2,_,_,_)) :- ETA1 > ETA2.

% Comparação por tempo de início
compare_start_time(<, (_,Start1,_,_), (_,Start2,_,_)) :- Start1 < Start2.
compare_start_time(>, (_,Start1,_,_), (_,Start2,_,_)) :- Start1 > Start2.

% flatten_schedule/2: Achata schedule por docas para lista única
flatten_schedule(Schedule, Flat) :-
    findall(Triplet, (member(_-Triplets-_, Schedule), member(Triplet, Triplets)), Flat).

flatten_schedule_multi(Schedule, Flat) :-
    findall(Quad, (member(_-Triplets-_-_, Schedule), member(Quad, Triplets)), Flat).

% total_delay_multi/2: Calcula delay total para schedule multi-crane
total_delay_multi([], 0).
total_delay_multi([_Dock-_Seq-Delay-_Cranes|Rest], TotalDelay) :-
    total_delay_multi(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% max_cranes_used/2: Encontra máximo de cranes usados
max_cranes_used([], 0).
max_cranes_used([_Dock-_Seq-_Delay-Cranes|Rest], Max) :-
    max_cranes_used(Rest, RestMax),
    Max is max(Cranes, RestMax).

% =========================================================
%  PREDICADO PARA COMPARAÇÃO DE ESTRATÉGIAS
% =========================================================

% compare_strategies/1: Compara single-crane vs multi-crane
compare_strategies(Comparison) :-
    findall(vessel(Dock, Nome, ETA, ETD, UT, LT),
            vessel(Dock, Nome, ETA, ETD, UT, LT), Vessels),
    group_vessels_by_dock(Vessels, DockGroups),
    
    % Single-crane strategy
    findall(Dock-Seq-Delay, (
        member(Dock-Vs, DockGroups),
        obtain_seq_shortest_dock(Vs, Seq, Delay)
    ), SingleSchedule),
    total_delay(SingleSchedule, TotalDelaySingle),
    count_crane_hours_single(SingleSchedule, CraneHoursSingle),
    
    % Multi-crane strategy  
    multi_crane_scheduling(DockGroups, MultiSchedule, TotalDelayMulti, MaxCranesUsed),
    count_crane_hours_multi(MultiSchedule, CraneHoursMulti),
    
    Comparison = comparison{
        single_crane: strategy{
            total_delay: TotalDelaySingle,
            crane_hours: CraneHoursSingle,
            max_cranes_used: 1,
            schedule: SingleSchedule
        },
        multi_crane: strategy{
            total_delay: TotalDelayMulti,
            crane_hours: CraneHoursMulti,
            max_cranes_used: MaxCranesUsed,
            schedule: MultiSchedule
        },
        improvement: improvement{
            delay_reduction: DelayReduction,
            crane_hours_difference: HoursDiff
        }
    },
    DelayReduction is TotalDelaySingle - TotalDelayMulti,
    HoursDiff is CraneHoursMulti - CraneHoursSingle.

% Conta horas-crane para single-crane
count_crane_hours_single([], 0).
count_crane_hours_single([_Dock-Triplets-_Delay|Rest], TotalHours) :-
    sum_triplet_durations(Triplets, Hours),
    count_crane_hours_single(Rest, RestHours),
    TotalHours is Hours + RestHours.

sum_triplet_durations([], 0).
sum_triplet_durations([(_,Start,End)|Rest], Total) :-
    Duration is End - Start + 1,
    sum_triplet_durations(Rest, RestTotal),
    Total is Duration + RestTotal.

% Conta horas-crane para multi-crane
count_crane_hours_multi([], 0).
count_crane_hours_multi([_Dock-Triplets-_Delay-_Cranes|Rest], TotalHours) :-
    sum_quadruplet_durations(Triplets, Hours),
    count_crane_hours_multi(Rest, RestHours),
    TotalHours is Hours + RestHours.

sum_quadruplet_durations([], 0).
sum_quadruplet_durations([(_,Start,End,_)|Rest], Total) :-
    Duration is End - Start + 1,
    sum_quadruplet_durations(Rest, RestTotal),
    Total is Duration + RestTotal.