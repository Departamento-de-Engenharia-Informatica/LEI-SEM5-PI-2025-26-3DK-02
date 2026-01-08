% =========================================================
%  Bibliotecas necessárias
% =========================================================
:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_client)).
:- use_module(library(http/json)).
:- use_module(library(http/http_cors)).
:- use_module(library(http/http_ssl_plugin)).

% =========================================================
%  MIDDLEWARE CORS GLOBAL - CORREÇÃO DEFINITIVA
% =========================================================
:- set_setting(http:cors, [*]).

% =========================================================
%  Associação entre URLs e predicados
% =========================================================
:- http_handler('/', responde_ola, []).
:- http_handler('/lapr5', responde_ola, []).
:- http_handler('/register_user', register_user, []).
:- http_handler('/send_file_post', send_file_post, []).
:- http_handler('/processa_json', processa_json, []).
:- http_handler('/shortest_delay', shortest_delay_endpoint, []).
:- http_handler('/shortest_delay_auto', shortest_delay_auto_endpoint, []).
:- http_handler('/compare_strategies', compare_strategies_endpoint, []).
:- http_handler('/planning/operation-plans/auto', schedule_auto_endpoint, []).
:- http_handler('/genetic_algorithm', handle_genetic_algorithm, []).
:- http_handler('/heuristic', heuristic_endpoint, []).
:- http_handler('/compare_all_algorithms', handle_compare_all_algorithms, []).

% =========================================================
%  Consultar modulos
% =========================================================
:- consult('schedule_by_minime_delay.pl').
:- consult('schedule_multi_crane.pl').
:- consult('combined_only.pl').
:- consult('auto_selection.pl').
:- consult('result_oem.pl').
:- consult('generic_algorithm_vessels.pl').
:- consult('balancedistribution.pl').

% ---------------------------------------------------------
% Factos dinâmicos
% ---------------------------------------------------------
:- dynamic vessel/6.

% =========================================================
%  Inicialização do servidor HTTP
% =========================================================
server(Port) :-
    http_server(http_dispatch, [port(Port)]).

% =========================================================
%  Predicado simples de resposta em texto (GET)
% =========================================================
responde_ola(_Request) :-
    format('Content-type: text/plain~n~n'),
    format('Olá LAPR5!~n').

% =========================================================
%  Exemplo GET / POST com parâmetros
% =========================================================
register_user(Request) :-
    http_parameters(Request,
        [ name(Name, []),
          sex(Sex, [oneof([male,female])]),
          birth_year(BY, [between(1850, 2100)])
        ]),
    format('Content-type: text/plain~n~n'),
    format('User registered!~n'),
    format('Name: ~w~nSex: ~w~nBirth Year: ~w~n', [Name, Sex, BY]).

% =========================================================
%  Exemplo POST com envio de ficheiro
% =========================================================
send_file_post(Request) :-
    http_parameters(Request, [ file(X, []) ]),
    format('Content-type: text/plain~n~n'),
    format('Received: ~w~n', [X]).

% =========================================================
%  Exemplo JSON — endpoint REST /processa_json
% =========================================================
processa_json(Request) :-
    http_read_json(Request, JsonIn, [json_object(dict)]),
    format('Recebido JSON: ~p~n', [JsonIn]),
    (   _{set_user: Num} :< JsonIn
    ->  Name = 'joao',
        JsonOut = _{name: Name, number: Num}
    ;   JsonOut = _{error: 'Campo set_user ausente'}
    ),
    reply_json(JsonOut, [json_object(dict)]).

% =========================================================
% Endpoint shortest delay (SINGLE-CRANE) - CORS CORRIGIDO
% =========================================================
shortest_delay_endpoint(Request) :-
    cors_enable(Request, [methods([get, options])]),
    http_parameters(Request, [
        date(Date, [optional(true), default('2025-11-14')])
    ]),
    
    get_approved_vessels(Date, Vessels),
    ( Vessels = [] ->
        reply_json(_{error: 'No approved vessels for the requested date'})
    ;
        retractall(vessel(_,_,_,_,_,_)),
        assert_all_vessels(Vessels),
        schedule_per_dock(Schedule),
        build_json_response(Date, Schedule, JsonResp),
        reply_json(JsonResp)
    ).

% =========================================================
% Endpoint shortest delay AUTO - CORS CORRIGIDO
% =========================================================
shortest_delay_auto_endpoint(Request) :-
    cors_enable(Request, [methods([get, options])]),
    http_parameters(Request, [date(Date, [])]),
    
    format(user_error, '=== MULTI-CRANE AUTO ENDPOINT ===~n', []),
    format(user_error, 'Date: ~w~n', [Date]),
    
    get_approved_vessels(Date, Vessels),
    format(user_error, 'Vessels from API: ~w~n', [Vessels]),
    
    ( Vessels = [] ->
        format(user_error, 'No vessels, using test data~n', []),
        retractall(vessel(_,_,_,_,_,_)),
        assertz(vessel('DockA', 'Critical1', 8, 11, 4, 2)),
        assertz(vessel('DockA', 'Critical2', 8, 12, 3, 3)),
        assertz(vessel('DockA', 'Critical3', 8, 13, 5, 2))
    ;
        format(user_error, 'Using real data~n', []),
        retractall(vessel(_,_,_,_,_,_)),
        assert_all_vessels(Vessels)
    ),
    
    ( catch(schedule_auto(SeqAuto, TotalDelay, MaxCranesUsed), 
            Error, 
            (format(user_error, 'ERROR in multi-crane auto: ~w~n', [Error]),
             schedule_per_dock(SingleSched),
             calculate_total_delay_single(SingleSched, TotalDelay),
             flatten_schedule_single(SingleSched, FlatSingle),
             convert_single_to_multi_sequence(FlatSingle, SeqAuto),
             MaxCranesUsed = 1)) ),
    
    format(user_error, 'Multi-crane result: Delay=~w, MaxCranes=~w~n', [TotalDelay, MaxCranesUsed]),
    
    build_multi_crane_response(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonResp),
    reply_json(JsonResp).

% =========================================================
% Endpoint para comparação - CORS CORRIGIDO
% =========================================================
compare_strategies_endpoint(Request) :-
    format(user_error, '=== COMPARE_STRATEGIES START ===~n', []),
    cors_enable(Request, [methods([get, options])]),
    
    catch(
        (
            http_parameters(Request, [
                date(Date, [optional(true), default('2025-11-14')])
            ]),
            format(user_error, 'Date parameter: ~w~n', [Date]),
            
            ( is_future_or_today(Date) ->
                get_approved_vessels(Date, Vessels),
                format(user_error, 'Vessels found: ~w~n', [length(Vessels)]),
                
                ( Vessels = [] ->
                    reply_json(_{error: "No approved vessels for the requested date"})
                ;
                    retractall(vessel(_,_,_,_,_,_)),
                    assert_all_vessels(Vessels),
                    
                    ( catch(schedule_per_dock(SingleSched), _, SingleSched = []) ),
                    
                    ( SingleSched = [] ->
                        DelaySingle = 0, HoursSingle = 0, SingleJson = []
                    ;
                        ( catch(calculate_total_delay_single(SingleSched, DelaySingle), _, DelaySingle = 0) ),
                        ( catch(calculate_crane_hours_single(SingleSched, HoursSingle), _, HoursSingle = 0) ),
                        ( catch(schedule_to_json_list(SingleSched, SingleJson), _, SingleJson = []) )
                    ),
                    
                    ( catch(schedule_auto(SeqAuto, DelayMulti, MaxMulti), _,
                          (DelayMulti = DelaySingle, MaxMulti = 1, SeqAuto = []) ) ),
                    
                    ( SeqAuto = [] ->
                        HoursMulti = HoursSingle, MultiJson = []
                    ; 
                        ( catch(multi_schedule_from_sequence(SeqAuto, MultiSched), _, MultiSched = []) ),
                        
                        ( MultiSched = [] ->
                            ( catch(create_fallback_multi_json(SeqAuto, MultiJson), _, MultiJson = []) )
                        ;
                            ( catch(calculate_crane_hours_multi(MultiSched, HoursMulti), _, HoursMulti = HoursSingle) ),
                            ( catch(multi_schedule_to_json_list(MultiSched, MultiJson), _,
                                  ( catch(create_fallback_multi_json(SeqAuto, MultiJson), _, MultiJson = []) )) )
                        )
                    ),
                    
                    FinalResponse = _{ 
                        comparison: _{
                            single_crane: _{
                                total_delay: DelaySingle,
                                crane_hours: HoursSingle,
                                max_cranes_used: 1,
                                schedule: SingleJson
                            },
                            multi_crane: _{
                                total_delay: DelayMulti,
                                crane_hours: HoursMulti, 
                                max_cranes_used: MaxMulti,
                                schedule: MultiJson
                            }
                        }
                    },
                    
                    format(user_error, 'Sending response with reply_json~n', []),
                    reply_json(FinalResponse)
                )
            ;   
                reply_json(_{error: "Date cannot be in the past"})
            )
        ),
        Exception,
        (
            format(user_error, 'EXCEPTION: ~w~n', [Exception]),
            reply_json(_{error: "Internal server error"})
        )
    ).

% =========================================================
% Endpoint da heurística - ADICIONADO E CORRIGIDO
% =========================================================
heuristic_endpoint(Request) :-
    cors_enable(Request, [methods([get, options])]),
    http_parameters(Request, [
        date(Date, [optional(true), default('2025-11-14')]),
        type(Type, [optional(true), default('combined'), atom])
    ]),
    
    format(user_error, '=== HEURISTIC ENDPOINT ===~n', []),
    format(user_error, 'Date: ~w, Type: ~w~n', [Date, Type]),
    
    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),
        
        ( Vessels = [] ->
            reply_json(_{error: 'No approved vessels for the requested date'})
        ;
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),
            
            % Executar heurística baseada no tipo
            ( Type = combined ->
                combined_only:combined_schedule(Vessels, Schedule, TotalDelay),
                combined_schedule_to_json(Schedule, JsonSchedule)
            ;
                % Fallback para outras heurísticas se necessário
                schedule_per_dock(Schedule),
                schedule_to_json_list(Schedule, JsonSchedule),
                total_delay(Schedule, TotalDelay)
            ),
            
            reply_json(_{
                date: Date,
                heuristic: Type,
                totalDelay: TotalDelay,
                schedule: JsonSchedule
            })
        )
    ;
        reply_json(_{error: 'Date cannot be in the past'})
    ).

% =========================================================
% Endpoint AUTO Operation Plans - CORS CORRIGIDO
% =========================================================
schedule_auto_endpoint(Request) :-
    cors_enable(Request, [methods([get, options])]),
    http_parameters(Request, [
        date(Date, [required(true)]),
        time_limit(TimeLimit, [optional(true), number, default(5)])
    ]),

    get_approved_vessels(Date, Vessels),

    (   Vessels = [] ->
        reply_json(_{ error: 'No approved VVNs for this date' })
    ;   catch(
            (
                auto_schedule(Vessels, _{ time_limit: TimeLimit }, RawSchedule),
                safe_total_delay(RawSchedule, TotalDelay),

                reply_json(_{
                    date: Date,
                    algorithm: auto,
                    totalDelay: TotalDelay,
                    schedule: RawSchedule
                })
            ),
            Error,
            reply_json(_{
                error: 'Auto scheduling failed',
                details: Error
            })
        )
    ).

% =========================================================
% Endpoint: Algoritmo Genético - CORS CORRIGIDO
% =========================================================
handle_genetic_algorithm(Request) :-
    cors_enable(Request, [methods([get, options])]),
    
    http_parameters(Request, [
        date(Date, [required(true)]),
        population_size(PopSize, [default(50), integer]),
        generations(NumGens, [default(100), integer]),
        prob_crossover(ProbCross, [default(85), integer]),
        prob_mutation(ProbMut, [default(10), integer]),
        stable_generations(Stable, [default(20), integer]),
        max_delay(MaxDelay, [default(48), integer]),
        strategy(Strategy, [default('multi'), atom]),   % LER ESTRATÉGIA
        time_limit(TimeLimit, [default(10), number])     % LER TEMPO LIMITE
    ]),

    format(user_error, 'AG Request: Date=~w Strategy=~w Time=~w Params=[Pop:~w, Gens:~w]~n', [Date, Strategy, TimeLimit, PopSize, NumGens]),

    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),
        
        ( Vessels = [] -> 
            reply_json(_{error: 'No vessels found for this date'})
        ;
            % Prepara os dados
            length(Vessels, _Qtd),
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),

            % Executa o AG (Com TimeLimit e Vessels passados corretamente)
            catch(
                % NOTA: O initialize agora leva 10 argumentos!
                initialize(NumGens, PopSize, Vessels, ProbCross, ProbMut, Stable, MaxDelay, TimeLimit, FinalPopulation, StopReason),
                Error,
                (format(user_error, 'GA Error: ~w~n', [Error]), fail)
            ),

            ( FinalPopulation = [BestGene*BestTime | _] ->
                true
            ;
                BestGene = [], BestTime = 0
            ),

            % Gera o JSON usando a Estratégia selecionada (Single/Multi)
            ga_schedule_to_json(BestGene, Strategy, ScheduleJson),

            reply_json(_{
                date: Date,
                algorithm: 'genetic_algorithm',
                strategy: Strategy,
                totalDelay: BestTime,
                stopReason: StopReason,
                schedule: ScheduleJson
            })
        )
    ; 
        reply_json(_{error: 'Date cannot be in the past'})
    ).

% =========================================================
% UTILITÁRIOS COMUNS
% =========================================================

assert_all_vessels([]).
assert_all_vessels([V|Vs]) :-
    assertz(V),
    assert_all_vessels(Vs).
    
is_future_or_today(DateString) :-
    split_string(DateString, "-", "", [YStr, MStr, DStr]),
    number_string(Y, YStr),
    number_string(M, MStr),
    number_string(D, DStr),
    date_time_stamp(date(Y, M, D, 0, 0, 0, 0, -, -), DateStamp),
    get_time(Now),
    DateStamp >= Now.

% =========================================================
% CONSTRUTORES DE RESPOSTA JSON
% =========================================================

build_json_response(Date, Schedule, JsonResp) :-
    schedule_to_json_list(Schedule, ScheduleJson),
    total_delay(Schedule, TotalDelay),
    JsonResp = _{date: Date, totalDelay: TotalDelay, schedule: ScheduleJson}.

build_multi_crane_response(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonResp) :-
    format(user_error, 'Building multi-crane response~n', []),
    group_multi_schedule_by_dock(SeqAuto, Schedule),
    format(user_error, 'Grouped schedule with ~w docks~n', [length(Schedule)]),
    (MaxCranesUsed =:= 1 -> Strategy = 'single-crane' ; Strategy = 'multi-crane'),
    JsonResp = _{
        date: Date,
        totalDelay: TotalDelay,
        maxCranesUsed: MaxCranesUsed,
        strategy: Strategy,
        schedule: Schedule
    }.

% =========================================================
% CONVERSÕES PARA JSON
% =========================================================

schedule_to_json_list([], []).
schedule_to_json_list([Dock-Triplets-Delay | Rest], [DockDict | JsonRest]) :-
    triplets_to_json_list(Triplets, VesselsJson),
    DockDict = _{dock: Dock, delay: Delay, vessels: VesselsJson},
    schedule_to_json_list(Rest, JsonRest).

triplets_to_json_list([], []).
triplets_to_json_list([(V, TIn, TEnd) | Rest], [VesselDict | JsonRest]) :-
    vessel_to_json(V, VesselJson),
    VesselDict = _{vessel: VesselJson, startTime: TIn, endTime: TEnd},
    triplets_to_json_list(Rest, JsonRest).

vessel_to_json(vessel(Dock, Name, ETA, ETD, UT, LT), VesselJson) :-
    VesselJson = _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT}.

total_delay([], 0).
total_delay([_-_-Delay | Rest], TotalDelay) :-
    total_delay(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

combined_schedule_to_json(Schedule, JsonSchedule) :-
    schedule_to_json_list(Schedule, JsonSchedule).

multi_schedule_to_json_list([], []).
multi_schedule_to_json_list([DockDict | Rest], [JsonDock | JsonRest]) :-
    DockDict = _{dock: Dock, delay: Delay, vessels: Vessels},
    multi_vessels_to_json_list(Vessels, VesselsJson),
    JsonDock = _{dock: Dock, delay: Delay, vessels: VesselsJson},
    multi_schedule_to_json_list(Rest, JsonRest).

multi_vessels_to_json_list([], []).
multi_vessels_to_json_list([Vessel | Rest], [VesselJson | JsonRest]) :-
    Vessel = _{vessel: VesselInfo, startTime: Start, endTime: End, cranesUsed: Cranes},
    VesselInfo = _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT},
    VesselJson = _{ 
        vessel: _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT},
        startTime: Start,
        endTime: End,
        cranesUsed: Cranes
    },
    multi_vessels_to_json_list(Rest, JsonRest).

% =========================================================
% AGRUPAMENTO MULTI-CRANE
% =========================================================

group_multi_schedule_by_dock([], []).
group_multi_schedule_by_dock(SeqAuto, Schedule) :-
    findall(Dock, (
        member((vessel(Dock,_,_,_,_,_),_,_,_), SeqAuto)
    ), AllDocks),
    list_to_set(AllDocks, UniqueDocks),
    
    findall(DockSchedule, (
        member(Dock, UniqueDocks),
        findall(VesselData, (
            member((Vessel,Start,End,Cranes), SeqAuto),
            Vessel = vessel(Dock,Name,ETA,ETD,UT,LT),
            VesselData = _{
                vessel: _{
                    dock: Dock,
                    name: Name, 
                    eta: ETA,
                    etd: ETD,
                    ut: UT,
                    lt: LT
                },
                startTime: Start,
                endTime: End,
                cranesUsed: Cranes
            }
        ), Vessels),
        
        calculate_dock_delay_simple(Vessels, DockDelay),
        DockSchedule = _{
            dock: Dock,
            delay: DockDelay,
            vessels: Vessels
        }
    ), Schedule).

calculate_dock_delay_simple(Vessels, TotalDelay) :-
    findall(Delay, (
        member(Vessel, Vessels),
        Vessel = _{vessel: VesselDict, endTime: EndTime},
        get_dict(etd, VesselDict, ETD),
        (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0)
    ), Delays),
    sum_list(Delays, TotalDelay).

create_fallback_multi_json(SeqAuto, JsonResult) :-
    format(user_error, 'Creating fallback JSON from SeqAuto~n', []),
    (   SeqAuto = [] ->
        JsonResult = []
    ;   
        findall(DockGroup, (
            findall(Dock, (
                member(Item, SeqAuto),
                (   Item = (vessel(Dock,_,_,_,_,_),_,_,_)
                ;   Item = vessel(Dock,_,_,_,_,_)
                )
            ), Docks),
            list_to_set(Docks, UniqueDocks),
            member(Dock, UniqueDocks),
            
            findall(VesselJson, (
                member(Item, SeqAuto),
                (   Item = (Vessel, Start, End, Cranes),
                    Vessel = vessel(Dock, Name, ETA, ETD, UT, LT)
                ;   Item = vessel(Dock, Name, ETA, ETD, UT, LT),
                    Start = ETA, End = ETD, Cranes = 1
                ),
                VesselJson = _{ 
                    vessel: _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT},
                    startTime: Start,
                    endTime: End,
                    cranesUsed: Cranes
                }
            ), Vessels),
            
            findall(Delay, (
                member(VesselJson, Vessels),
                VesselJson = _{vessel: VesselDict, endTime: EndTime},
                get_dict(etd, VesselDict, ETD),
                (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0)
            ), Delays),
            sum_list(Delays, DockDelay),
            
            DockGroup = _{dock: Dock, delay: DockDelay, vessels: Vessels}
        ), JsonResult)
    ).

% =========================================================
% FUNÇÕES AUXILIARES
% =========================================================

convert_single_to_multi_sequence([], []).
convert_single_to_multi_sequence([(Vessel, Start, End)|Rest], [(Vessel, Start, End, 1)|MultiRest]) :-
    convert_single_to_multi_sequence(Rest, MultiRest).

flatten_schedule_single([], []).
flatten_schedule_single([_Dock-Triplets-_Delay|Rest], AllTriplets) :-
    flatten_schedule_single(Rest, RestTriplets),
    append(Triplets, RestTriplets, AllTriplets).

calculate_total_delay_single([], 0).
calculate_total_delay_single([_Dock-_Triplets-Delay|Rest], TotalDelay) :-
    calculate_total_delay_single(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

calculate_crane_hours_single([], 0).
calculate_crane_hours_single([_Dock-Triplets-_Delay|Rest], TotalHours) :-
    calculate_crane_hours_single_aux(Triplets, 0, Hours),
    calculate_crane_hours_single(Rest, RestHours),
    TotalHours is Hours + RestHours.

calculate_crane_hours_single_aux([], Acc, Acc).
calculate_crane_hours_single_aux([(_, Start, End)|Rest], Acc, Total) :-
    HoursThis is End - Start + 1,
    NewAcc is Acc + HoursThis,
    calculate_crane_hours_single_aux(Rest, NewAcc, Total).

normalize_dock(DockId, DockId).

safe_total_delay(Schedule, TotalDelay) :-
    (   catch(calculate_total_delay_single(Schedule, TotalDelay), _, fail)
    ->  true
    ;   TotalDelay = 0
    ).

% =========================================================
% BUSCAR DADOS DA API EXTERNA
% =========================================================
get_approved_vessels(DateStr, Vessels) :-
   API_URL = 'http://localhost:5000/api/VesselVisitNotifications/status/Approved',
    catch(
        http_get(API_URL, JsonList, [json(JsonList), json_object(dict)]),
        E,
        (
            format(user_error, 'ERROR calling VVN API: ~w~n', [E]),
            JsonList = []
        )
    ),
    include(is_for_date(DateStr), JsonList, Filtered),
    format(user_error, 'Filtered VVNs: ~w~n', [length(Filtered)]),
    dicts_to_vessels_corrected(Filtered, Vessels).

dicts_to_vessels_corrected([], []).
dicts_to_vessels_corrected([Dict|Rest], AllVessels) :-
    dict_to_vessels_corrected(Dict, Vessels),
    dicts_to_vessels_corrected(Rest, RestVessels),
    append(Vessels, RestVessels, AllVessels).

dict_to_vessels_corrected(Dict, Vessels) :-
    get_dict(assignedDockId, Dict, DockId),
    get_dict(eta, Dict, ETAAtom),
    get_dict(etd, Dict, ETDAtom),
    
    sub_string(ETAAtom, 11, 2, _, ETA_HourStr),
    atom_number(ETA_HourStr, ETA),
    
    sub_string(ETDAtom, 11, 2, _, ETD_HourStr),
    atom_number(ETD_HourStr, ETD),
    
    get_dict(containersInfo, Dict, Containers),
    (   member(ContainerInfo, Containers),
        get_dict(type, ContainerInfo, 1)
    ->  get_dict(processingTime, ContainerInfo, UT_Min),
                UT is UT_Min / 60.0
    ;   UT = 0
    ),
    (   member(ContainerInfo, Containers),
        get_dict(type, ContainerInfo, 0)
    ->  get_dict(processingTime, ContainerInfo, LT_Min),
                LT is LT_Min / 60.0
            ;   LT = 0
    ),
    
    get_dict(vesselsDto, Dict, VesselsDto),
    vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, VesselsDto, Vessels).

vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, [], [
    vessel(Dock, "Navio Agendado", ETA, ETD, UT, LT)
]) :-
    normalize_dock(DockId, Dock).

vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, [VDto|Rest], [Vessel|VesselsRest]) :-
    get_dict(name, VDto, Name),
    normalize_dock(DockId, Dock),
    Vessel = vessel(Dock, Name, ETA, ETD, UT, LT),
    vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, Rest, VesselsRest).

is_for_date(DateAtom, Dict) :-
    get_dict(eta, Dict, Arrival),
    atom_string(DateAtom, DateStr),
    sub_string(Arrival, 0, 10, _, DateStr).

% =========================================================
% Auxiliares de Conversão para o AG (JSON Formatter)
% =========================================================

% =========================================================
% CONVERSÃO PARA JSON (COM SUPORTE A STRATEGY)
% =========================================================

ga_schedule_to_json(ListVessels, Strategy, JsonList) :-
    % Passamos a Strategy para o recalculate_times
    recalculate_times(ListVessels, Strategy, ScheduleWithTimes),
    
    findall(Dock, member(vessel(Dock,_,_,_,_,_), ListVessels), Docks),
    sort(Docks, UniqueDocks),
    maplist(create_ga_dock_json(ScheduleWithTimes), UniqueDocks, JsonList).

create_ga_dock_json(FullSchedule, DockId, _{dock: DockId, delay: DockDelay, vessels: VesselsJson}) :-
    findall(VJson, (
        % Agora lemos também o CranesUsed
        member((Vessel, Start, End, CranesUsed), FullSchedule),
        Vessel = vessel(DockId, Name, ETA, ETD, UT, LT),
        
        (End > ETD -> Delay is End - ETD ; Delay is 0),
        
        VJson = _{
            vessel: _{name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT},
            startTime: Start,
            endTime: End,
            delay: Delay,
            cranesUsed: CranesUsed
        }
    ), VesselsJson),
    
    findall(D, (member(V, VesselsJson), D = V.delay), Delays),
    sum_list(Delays, DockDelay).

% =========================================================
%  HANDLER: COMPARAR ALGORITMOS (AG vs HEURÍSTICA)
% =========================================================

handle_compare_all_algorithms(Request) :-
    cors_enable(Request, [methods([get, post, options])]),
    
    http_parameters(Request, [
        date(Date, [required(true)]),
       
        population_size(PopSize, [default(50), integer]),
        generations(NumGens, [default(100), integer]),
        time_limit(TimeLimit, [default(2.0), number]), % Tempo curto para não encravar
        strategy(Strategy, [default('multi'), atom])
    ]),

    format(user_error, 'COMPARE Request: Date=~w Strategy=~w~n', [Date, Strategy]),

    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),
        
        ( Vessels = [] -> 
            reply_json(_{error: 'No vessels found'})
        ;
            length(Vessels, _Qtd),
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),

            % ---------------------------------------------------------
            % 1. CORRER ALGORITMO GENÉTICO (AG)
            % ---------------------------------------------------------
            get_time(T_Start_AG),
            catch(
                % Chama o initialize com os parâmetros recebidos
                % Probabilidades fixas (85/10) e MaxDelay (48) para simplificar a comparação
                initialize(NumGens, PopSize, Vessels, 85, 10, 10, 48, TimeLimit, FinalPopAG, StopReasonAG),
                _, 
                (FinalPopAG = [], StopReasonAG = 'Error')
            ),
            
            ( FinalPopAG = [BestGeneAG*BestTimeAG | _] -> 
                true 
            ; 
                BestGeneAG = [], BestTimeAG = -1 
            ),
            
            get_time(T_End_AG),
            TimeAG is T_End_AG - T_Start_AG,
            
            % Converter para JSON usando a Estratégia correta
            ga_schedule_to_json(BestGeneAG, Strategy, ScheduleJsonAG),
            
            ResultAG = _{
                algorithm: "Genetic Algorithm",
                totalDelay: BestTimeAG,
                executionTime: TimeAG,
                schedule: ScheduleJsonAG,
                params: _{generations: NumGens, pop: PopSize, stop: StopReasonAG}
            },

            % ---------------------------------------------------------
            % 2. CORRER HEURÍSTICA (Baseline: Ordem de Chegada)
            % ---------------------------------------------------------
            get_time(T_Start_Heur),
            
            % Simplesmente ordena os navios por ETA (3º elemento do facto vessel)
            sort(3, @=<, Vessels, SortedVessels), 
            
            % Avalia esta sequência básica
            evaluate(SortedVessels, DelayHeur),
            
            get_time(T_End_Heur),
            TimeHeur is T_End_Heur - T_Start_Heur,
            
            ga_schedule_to_json(SortedVessels, Strategy, ScheduleJsonHeur),
            
            ResultHeur = _{
                algorithm: "Heuristic (FCFS)",
                totalDelay: DelayHeur,
                executionTime: TimeHeur,
                schedule: ScheduleJsonHeur,
                params: _{info: "Sorted by ETA (Simple Baseline)"}
            },

            % ---------------------------------------------------------
            % 3. RESPONDER COM A LISTA DOS DOIS
            % ---------------------------------------------------------
            reply_json([ResultAG, ResultHeur])
        )
    ; 
        reply_json(_{error: 'Date cannot be in the past'})
    ).



% Simula o agendamento para obter StartTime e EndTime exatos
% =========================================================
% CÁLCULO DE TEMPOS (LÓGICA SINGLE VS MULTI)
% =========================================================

recalculate_times(Seq, Strategy, Schedule) :- 
    recalculate_aux(Seq, Strategy, [], Schedule).

recalculate_aux([], _, _, []).
recalculate_aux([Vessel|Rest], Strategy, Docks, [(Vessel, Start, End, CranesUsed)|RestSched]) :-
    Vessel = vessel(Dock, _, ETA, _, UT, LT), 
    
    % 1. Obter tempo livre da doca
    get_dock_time_ga(Dock, Docks, FreeTime),
    
    % 2. Calcular Início (Max entre ETA e Doca Livre)
    (FreeTime < ETA -> Start = ETA ; Start = FreeTime),
    
    % 3. Lógica MULTI-CRANE (AC 5)
    TotalOpTime is UT + LT,
    
    (Strategy == 'multi' ->
        CranesUsed = 2,           % Assume 2 gruas
        Duration is TotalOpTime / 2.0
    ;
        CranesUsed = 1,           % Assume 1 grua (padrão)
        Duration is TotalOpTime
    ),

    End is Start + Duration,
    
    % 4. Atualizar doca
    update_dock_time_ga(Dock, End, Docks, NewDocks),
    
    recalculate_aux(Rest, Strategy, NewDocks, RestSched).

% Gestão de estado das docas (Local ao AG para não conflitar)
get_dock_time_ga(_, [], 0).
get_dock_time_ga(Dock, [(Dock, Time)|_], Time) :- !.
get_dock_time_ga(Dock, [_|Rest], Time) :- get_dock_time_ga(Dock, Rest, Time).

update_dock_time_ga(Dock, Time, [], [(Dock, Time)]).
update_dock_time_ga(Dock, Time, [(Dock, _)|Rest], [(Dock, Time)|Rest]) :- !.
update_dock_time_ga(Dock, Time, [H|Rest], [H|UpdatedRest]) :- 
    update_dock_time_ga(Dock, Time, Rest, UpdatedRest).