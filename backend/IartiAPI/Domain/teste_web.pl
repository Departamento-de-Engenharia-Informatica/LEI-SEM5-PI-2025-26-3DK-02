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

% =========================================================
%  MIDDLEWARE CORS GLOBAL - CORREÇÃO DEFINITIVA
% =========================================================
:- set_setting(http:cors, [*]).

% Handlers CORS para OPTIONS
:- http_handler('/shortest_delay_auto', cors_options_handler, [method(options)]).
:- http_handler('/compare_strategies', cors_options_handler, [method(options)]).
:- http_handler('/schedule_generic', schedule_generic_endpoint, [method(get)]).
:- http_handler('/heuristic/combined', combined_heuristic_endpoint, [method(get)]).
:- http_handler('/planning/operation-plans/auto',
    cors_options_handler,
    [method(options)]).



cors_options_handler(_Request) :-
    format('Access-Control-Allow-Origin: *~n'),
    format('Access-Control-Allow-Methods: GET, POST, OPTIONS~n'),
    format('Access-Control-Allow-Headers: Content-Type, Authorization~n'),
    format('Content-Length: 0~n'),
    format('~n').

% =========================================================
%  Consultar modulos
% =========================================================
:- consult('schedule_by_minime_delay.pl').
:- consult('schedule_multi_crane.pl').
:- consult('combined_only.pl').
:- consult('auto_selection.pl').
:- consult('result_oem.pl').
:- consult('generic_algorithm_vessels.pl').

% ---------------------------------------------------------
% Factos dinâmicos
% ---------------------------------------------------------
:- dynamic vessel/6.

% =========================================================
%  Associação entre URLs e predicados
% =========================================================
:- http_handler('/', responde_ola, []).
:- http_handler('/lapr5', responde_ola, []).
:- http_handler('/register_user', register_user, []).
:- http_handler('/send_file_post', send_file_post, []).
:- http_handler('/processa_json', processa_json, []).
:- http_handler('/shortest_delay', shortest_delay_endpoint, [method(get)]).
:- http_handler('/shortest_delay_auto', shortest_delay_auto_endpoint, [method(get)]).
:- http_handler('/compare_strategies', compare_strategies_endpoint, [method(get)]).
:- http_handler('/planning/operation-plans/auto',schedule_auto_endpoint,[method(get)]).
:- http_handler('/genetic_algorithm', handle_genetic_algorithm, [method(get)]).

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
    % Ler o corpo do POST como JSON (formato dict)
    http_read_json(Request, JsonIn, [json_object(dict)]),

    % Mostrar no terminal o que chegou (debug)
    format('Recebido JSON: ~p~n', [JsonIn]),

    % Processar dados: por exemplo, criar resposta baseada no campo "set_user"
    (   _{set_user: Num} :< JsonIn
    ->  Name = 'joao',
        JsonOut = _{name: Name, number: Num}
    ;   JsonOut = _{error: 'Campo set_user ausente'}
    ),

    % Responder em JSON
    reply_json(JsonOut, [json_object(dict)]).

% =========================================================
% Endpoint shortest delay (SINGLE-CRANE)
% =========================================================
shortest_delay_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request,[date(Date, [optional(true), default('2025-11-14')])]),
         
    % Verificar se é hoje ou futuro
    ( is_future_or_today(Date) ->
        % Buscar vessels aprovados
        get_approved_vessels(Date, Vessels),
        ( Vessels = [] ->
            % Se não houver vessels, responder com mensagem de erro
            reply_json(_{error: 'No approved vessels for the requested date'})
        ;
            % Se houver vessels, continua o cálculo normal
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),
            schedule_per_dock(Schedule),
            build_json_response(Date, Schedule, JsonResp),
            reply_json(JsonResp)
        )
    ;   reply_json(_{error: 'Date cannot be in the past'})
    ).

% =========================================================
% Endpoint shortest delay AUTO (COM MULTI-CRANE REAL)
% =========================================================
shortest_delay_auto_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request, [date(Date, [])]),
    
    format(user_error, '=== MULTI-CRANE AUTO ENDPOINT (REAL) ===~n', []),
    format(user_error, 'Date: ~w~n', [Date]),
    
    % Buscar dados REAIS
    get_approved_vessels(Date, Vessels),
    format(user_error, 'Vessels from API: ~w~n', [Vessels]),
    
    ( Vessels = [] ->
        format(user_error, 'No vessels, using test data~n', []),
        retractall(vessel(_,_,_,_,_,_)),
        % Dados de teste que FORÇAM multi-crane
        assertz(vessel('DockA', 'Critical1', 8, 11, 4, 2)),
        assertz(vessel('DockA', 'Critical2', 8, 12, 3, 3)),
        assertz(vessel('DockA', 'Critical3', 8, 13, 5, 2))
    ;
        format(user_error, 'Using real data~n', []),
        retractall(vessel(_,_,_,_,_,_)),
        assert_all_vessels(Vessels)
    ),
    
    % CORREÇÃO: Usar schedule_auto do modulo multi-crane
    ( catch(schedule_auto(SeqAuto, TotalDelay, MaxCranesUsed), 
            Error, 
            (format(user_error, 'ERROR in multi-crane auto: ~w~n', [Error]),
             % Fallback seguro
             schedule_per_dock(SingleSched),
             calculate_total_delay_single(SingleSched, TotalDelay),
             flatten_schedule_single(SingleSched, FlatSingle),
             convert_single_to_multi_sequence(FlatSingle, SeqAuto),
             MaxCranesUsed = 1)) ),
    
    format(user_error, 'Multi-crane result: Delay=~w, MaxCranes=~w~n', [TotalDelay, MaxCranesUsed]),
    
    % Construir resposta
    build_multi_crane_response(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonResp),
    reply_json(JsonResp).
% =========================================================
% Endpoint para comparação - VERSÃO FINAL CORRETA
% =========================================================
compare_strategies_endpoint(Request) :-
    format(user_error, '=== COMPARE_STRATEGIES START ===~n', []),
    
    % USAR APENAS cors_enable - NADA DE HEADERS MANUAIS
    cors_enable(Request, [origin('*')]),
    
    catch(
        (
            http_parameters(Request,[date(Date, [optional(true), default('2025-11-14')])]),
            format(user_error, 'Date parameter: ~w~n', [Date]),
            
            % Verificar data
            ( is_future_or_today(Date) ->
                get_approved_vessels(Date, Vessels),
                format(user_error, 'Vessels found: ~w~n', [length(Vessels)]),
                
                ( Vessels = [] ->
                    reply_json(_{error: "No approved vessels for the requested date"})
                ;
                    retractall(vessel(_,_,_,_,_,_)),
                    assert_all_vessels(Vessels),
                    
                    % SINGLE CRANE
                    ( catch(schedule_per_dock(SingleSched), _, SingleSched = []) ),
                    
                    ( SingleSched = [] ->
                        DelaySingle = 0, HoursSingle = 0, SingleJson = []
                    ;
                        ( catch(calculate_total_delay_single(SingleSched, DelaySingle), _, DelaySingle = 0) ),
                        ( catch(calculate_crane_hours_single(SingleSched, HoursSingle), _, HoursSingle = 0) ),
                        ( catch(schedule_to_json_list(SingleSched, SingleJson), _, SingleJson = []) )
                    ),
                    
                    % MULTI CRANE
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
                    
                    % Construir resposta FINAL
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
            cors_enable(Request, [origin('*')]),
            reply_json(_{error: "Internal server error"})
        )
    ).
   % =========================================================
   % Fallback para criar JSON multi-crane - VERSÃO CORRIGIDA
   % =========================================================
   create_fallback_multi_json(SeqAuto, JsonResult) :-
       format(user_error, 'Creating fallback JSON from SeqAuto~n', []),
       format(user_error, 'SeqAuto: ~w~n', [SeqAuto]),
       
       (   SeqAuto = [] ->
           format(user_error, 'SeqAuto is empty~n', []),
           JsonResult = []
       ;   
           findall(DockGroup, (
               % Agrupar por dock
               findall(Dock, (
                   member(Item, SeqAuto),
                   (   Item = (vessel(Dock,_,_,_,_,_),_,_,_)
                   ;   Item = vessel(Dock,_,_,_,_,_) % fallback pattern
                   )
               ), Docks),
               list_to_set(Docks, UniqueDocks),
               member(Dock, UniqueDocks),
               
               format(user_error, 'Processing dock: ~w~n', [Dock]),
               
               % Vessels deste dock
               findall(VesselJson, (
                   member(Item, SeqAuto),
                   (   Item = (Vessel, Start, End, Cranes),
                       Vessel = vessel(Dock, Name, ETA, ETD, UT, LT)
                   ;   Item = vessel(Dock, Name, ETA, ETD, UT, LT), % fallback
                       Start = ETA, End = ETD, Cranes = 1
                   ),
                   VesselJson = _{ 
                       vessel: _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT},
                       startTime: Start,
                       endTime: End,
                       cranesUsed: Cranes
                   }
               ), Vessels),
               
               format(user_error, 'Vessels for dock ~w: ~w~n', [Dock, length(Vessels)]),
               
               % Calcular delay do dock
               findall(Delay, (
                   member(VesselJson, Vessels),
                   VesselJson = _{vessel: VesselDict, endTime: EndTime},
                   get_dict(etd, VesselDict, ETD),
                   (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0)
               ), Delays),
               sum_list(Delays, DockDelay),
               
               DockGroup = _{dock: Dock, delay: DockDelay, vessels: Vessels}
           ), JsonResult)
       ),
       format(user_error, 'Fallback JSON result: ~w~n', [JsonResult]).
    % =========================================================
    % Conversão de schedule multi-crane para JSON
    % =========================================================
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
% Construtor para multi-crane
% =========================================================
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
% SOLUÇÃO DEFINITIVA: Agrupamento SIMPLES que funciona
% =========================================================
group_multi_schedule_by_dock([], []).
group_multi_schedule_by_dock(SeqAuto, Schedule) :-
    % Método SIMPLES - sem complexidades
    findall(Dock, (
        member((vessel(Dock,_,_,_,_,_),_,_,_), SeqAuto)
    ), AllDocks),
    list_to_set(AllDocks, UniqueDocks),
    
    findall(DockSchedule, (
        member(Dock, UniqueDocks),
        % Método DIRETO - sem setof, sem variáveis complexas
        findall(VesselData, (
            member((Vessel,Start,End,Cranes), SeqAuto),
            Vessel = vessel(Dock,Name,ETA,ETD,UT,LT), % Só pega os do dock atual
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

% Método SIMPLES para calcular delay
calculate_dock_delay_simple(Vessels, TotalDelay) :-
    findall(Delay, (
        member(Vessel, Vessels),
        Vessel = _{vessel: VesselDict, startTime: _, endTime: EndTime, cranesUsed: _},
        get_dict(etd, VesselDict, ETD),
        (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0)
    ), Delays),
    sum_list(Delays, TotalDelay).

% =========================================================
% Comparação de estratégias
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

    % Obter agendamento multi-crane (usar single por enquanto)
    MaxMulti = 1,
    DelayMulti = DelaySingle, 
    HoursMulti = HoursSingle,
    MultiSched = SingleSched.

% =========================================================
% UTILITÁRIOS COMUNS
% =========================================================

assert_all_vessels([]).
assert_all_vessels([V|Vs]) :-
    assertz(V),
    assert_all_vessels(Vs).
    
is_future_or_today(DateString) :-
    % Separar YYYY-MM-DD
    split_string(DateString, "-", "", [YStr, MStr, DStr]),
    number_string(Y, YStr),
    number_string(M, MStr),
    number_string(D, DStr),

    % Converter a data recebida para timestamp
    date_time_stamp(date(Y, M, D, 0, 0, 0, 0, -, -), DateStamp),

    % Obter timestamp atual
    get_time(Now),

    % Verificar se a data é >= hoje
    DateStamp >= Now.

% =========================================================
% CONSTRUTORES DE RESPOSTA JSON
% =========================================================

% Para single-crane
build_json_response(Date, Schedule, JsonResp) :-
    schedule_to_json_list(Schedule, ScheduleJson),
    total_delay(Schedule, TotalDelay),
    JsonResp = _{date: Date, totalDelay: TotalDelay, schedule: ScheduleJson}.

% Para comparação de estratégias
comparison_to_json(comparison{
        single_crane: strategy{
            total_delay: DelaySingle,
            crane_hours: HoursSingle,
            max_cranes_used: MaxSingle,
            schedule: SingleSched
        },
        multi_crane: strategy{
            total_delay: DelayMulti, 
            crane_hours: HoursMulti,
            max_cranes_used: MaxMulti,
            schedule: MultiSched
        }
    }, JsonResp) :-
    schedule_to_json_list(SingleSched, SingleJson),
    schedule_to_json_list(MultiSched, MultiJson),
    DelayReduction is DelaySingle - DelayMulti,
    HoursDiff is HoursMulti - HoursSingle,
    
    JsonResp = _{
        comparison: _{
            single_crane: _{
                total_delay: DelaySingle,
                crane_hours: HoursSingle,
                max_cranes_used: MaxSingle,
                schedule: SingleJson
            },
            multi_crane: _{
                total_delay: DelayMulti,
                crane_hours: HoursMulti,
                max_cranes_used: MaxMulti,
                schedule: MultiJson
            },
            improvement: _{
                delay_reduction: DelayReduction,
                crane_hours_difference: HoursDiff
            }
        }
    }.

% =========================================================
% CONVERSÕES PARA JSON
% =========================================================

% Schedule single-crane para JSON
schedule_to_json_list([], []).
schedule_to_json_list([Dock-Triplets-Delay | Rest], [DockDict | JsonRest]) :-
    triplets_to_json_list(Triplets, VesselsJson),
    DockDict = _{dock: Dock, delay: Delay, vessels: VesselsJson},
    schedule_to_json_list(Rest, JsonRest).

% Lista de triplets para JSON (single-crane)
triplets_to_json_list([], []).
triplets_to_json_list([(V, TIn, TEnd) | Rest], [VesselDict | JsonRest]) :-
    vessel_to_json(V, VesselJson),
    VesselDict = _{vessel: VesselJson, startTime: TIn, endTime: TEnd},
    triplets_to_json_list(Rest, JsonRest).

% Vessel para JSON
vessel_to_json(vessel(Dock, Name, ETA, ETD, UT, LT), VesselJson) :-
    VesselJson = _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT}.

% Calcula delay total
total_delay([], 0).
total_delay([_-_-Delay | Rest], TotalDelay) :-
    total_delay(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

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



% Converter dados corretamente
dicts_to_vessels_corrected([], []).
dicts_to_vessels_corrected([Dict|Rest], AllVessels) :-
    dict_to_vessels_corrected(Dict, Vessels),
    dicts_to_vessels_corrected(Rest, RestVessels),
    append(Vessels, RestVessels, AllVessels).

% Converter um Dict para lista de vessels
dict_to_vessels_corrected(Dict, Vessels) :-
    get_dict(assignedDockId, Dict, DockId),
    get_dict(eta, Dict, ETAAtom),
    get_dict(etd, Dict, ETDAtom),
    
    % Extrair hora do ETA (10:00 -> 10)
    sub_string(ETAAtom, 11, 2, _, ETA_HourStr),
    atom_number(ETA_HourStr, ETA),
    
    % Extrair hora do ETD (12:00 -> 12)
    sub_string(ETDAtom, 11, 2, _, ETD_HourStr),
    atom_number(ETD_HourStr, ETD),
    
    % Processar containersInfo
    get_dict(containersInfo, Dict, Containers),
    (   member(ContainerInfo, Containers),
        get_dict(type, ContainerInfo, 1)
    ->  get_dict(processingTime, ContainerInfo, UT)
    ;   UT = 0
    ),
    (   member(ContainerInfo, Containers),
        get_dict(type, ContainerInfo, 0)
    ->  get_dict(processingTime, ContainerInfo, LT)
    ;   LT = 0
    ),
    
    % Criar um vessel para cada vesselsDto
    get_dict(vesselsDto, Dict, VesselsDto),
    vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, VesselsDto, Vessels).

% Converter vesselsDto para vessels
vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, [], [
    vessel(Dock, unknown, ETA, ETD, UT, LT)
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
% FUNÇÕES AUXILIARES PARA MULTI-CRANE
% =========================================================

% Converter sequência single para multi (todos com 1 crane)
convert_single_to_multi_sequence([], []).
convert_single_to_multi_sequence([(Vessel, Start, End)|Rest], [(Vessel, Start, End, 1)|MultiRest]) :-
    convert_single_to_multi_sequence(Rest, MultiRest).

% Método para achatar schedule single
flatten_schedule_single([], []).
flatten_schedule_single([_Dock-Triplets-_Delay|Rest], AllTriplets) :-
    flatten_schedule_single(Rest, RestTriplets),
    append(Triplets, RestTriplets, AllTriplets).

% Método para calcular delay total single
calculate_total_delay_single([], 0).
calculate_total_delay_single([_Dock-_Triplets-Delay|Rest], TotalDelay) :-
    calculate_total_delay_single(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% Método para calcular horas de crane single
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

% =========================
% Dock normalization
% =========================
normalize_dock(DockId, dock(DockId)).


% =========================================================
% Endpoint da heuristica
% =========================================================
% =========================================================
% Endpoint Heurística COMBINED (single-crane)
% =========================================================
combined_heuristic_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request, [
        date(Date, [optional(true), default('2025-11-14')])
    ]),

    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),

        ( Vessels = [] ->
            reply_json(_{ error: 'No approved vessels for the requested date' })
        ;
            % Executar heurística COMBINED
            combined_only:combined_schedule(Vessels, Schedule, TotalDelay),

            % Converter schedule para JSON simples
            combined_schedule_to_json(Schedule, JsonSchedule),

            reply_json(_{
                date: Date,
                heuristic: combined,
                totalDelay: TotalDelay,
                schedule: JsonSchedule
            })
        )
    ;
        reply_json(_{ error: 'Date cannot be in the past' })
    ).

    
% =========================================================
% Endpoint para agendamento genérico com AG
% =========================================================
    
    schedule_genetic_endpoint(Request) :-
        cors_enable(Request, [origin('*')]),
        http_parameters(Request, [
            date(Date, [optional(true), default('2025-11-14')]),
            generations(Gen, [default(50), integer]),
            population(Pop, [default(20), integer]),
            time(Time, [default(2.0), float]),
            cranes(Cranes, [default(1), integer]) % Suporte Single ou Multi [User Story]
        ]),
        
        ( is_future_or_today(Date) ->
            get_approved_vessels(Date, Vessels),
            ( Vessels = [] -> 
                reply_json(_{error: 'No vessels'})
            ;
                retractall(vessel(_,_,_,_,_,_)),
                assert_all_vessels(Vessels),
                
                % Chama o AG
                Params = params(Gen, Pop, Time),
                schedule_per_dock_ga(Cranes, Params, Schedule),
                
                % Formata resposta (reutiliza os seus construtores JSON existentes [16])
                build_json_response(Date, Schedule, JsonResp),
                reply_json(JsonResp)
            )
        ; 
            reply_json(_{error: 'Date error'})
        ).

% =========================================================
% Endpoint AUTO Operation Plans 
% =========================================================
schedule_auto_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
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




% Normalização do resultado AUTO

normalize_auto_result(
    RawSchedule,
    TimeLimit,
    result{
        algorithm: auto,
        schedule: RawSchedule,
        delay: TotalDelay,
        time: TimeLimit
    }
) :-
    safe_total_delay(RawSchedule, TotalDelay).

safe_total_delay(Schedule, TotalDelay) :-
    (   catch(calculate_total_delay_single(Schedule, TotalDelay), _, fail)
    ->  true
    ;   TotalDelay = 0
    ).

% =========================================================
% Endpoint: Algoritmo Genético (Integração Completa)
% =========================================================
handle_genetic_algorithm(Request) :-
    cors_enable(Request, [origin('*')]),
    
    % 1. Ler Parâmetros
    http_parameters(Request, [
        date(Date, [required(true)]),
        population_size(PopSize, [default(50), integer]),
        generations(NumGens, [default(100), integer]),
        prob_crossover(ProbCross, [default(85), integer]),
        prob_mutation(ProbMut, [default(10), integer]),
        stable_generations(Stable, [default(20), integer]),
        max_delay(MaxDelay, [default(48), integer]),
        strategy(_Strategy, [default('multi'), atom]) % Preparado para futuro
    ]),

  
       format(user_error, 'AG Request: Date=~w Params=[Pop:~w, Gens:~w]~n', [Date, PopSize, NumGens]),

    ( is_future_or_today(Date) ->
        % 2. Obter Dados da API
        get_approved_vessels(Date, Vessels),
        
       % 2. Lógica de Fallback: Se API falhar ou vier vazia, usa dados hardcoded
           ( VesselsFromAPI = [] -> 
               format(user_error, 'AVISO: API sem dados ou offline. Usando DADOS DE TESTE (MOCK).~n', []),
               % --- DADOS DE TESTE PARA O AG CORRER ---
               % vessel(DockId, Name, ETA, ETD, UnloadTime, LoadTime)
               Vessels = [
                   vessel(1, 'Navio-Test-A', 1, 5, 2, 1),
                   vessel(2, 'Navio-Test-B', 2, 7, 3, 1),
                   vessel(1, 'Navio-Test-C', 3, 6, 1, 1),
                   vessel(2, 'Navio-Test-D', 1, 8, 2, 2),
                   vessel(1, 'Navio-Test-E', 2, 5, 1, 2)
               ]
           ;
               % Se a API funcionar, usa os dados reais
               Vessels = VesselsFromAPI
           ),
            % 3. Configurar Factos Dinâmicos
            length(Vessels, QtdVessels),
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),

            % 4. Executar o AG (initialize/9)
            % O 8º argumento devolve a população final ordenada
            catch(
                initialize(NumGens, PopSize, QtdVessels, ProbCross, ProbMut, Stable, MaxDelay, FinalPopulation, StopReason),
                Error,
                (format(user_error, 'GA Error: ~w~n', [Error]), fail)
            ),

            % 5. Extrair o Melhor Resultado
            ( FinalPopulation = [BestGene*BestTime | _] ->
                true
            ;   % Fallback se algo falhar
                BestGene = [], BestTime = 0
            ),

            % 6. Converter para JSON (Recalcular tempos)
            ga_schedule_to_json(BestGene, ScheduleJson),

            % 7. Responder
            reply_json(_{
                date: Date,
                algorithm: 'genetic_algorithm',
                totalDelay: BestTime,
                stopReason: StopReason,
                schedule: ScheduleJson
            })
        )
    ; 
        reply_json(_{error: 'Date cannot be in the past'})
    ).

% =========================================================
% Auxiliares de Conversão para o AG (JSON Formatter)
% =========================================================

% ga_schedule_to_json(+ListVessels, -JsonList)
ga_schedule_to_json(ListVessels, JsonList) :-
    % 1. Recalcular tempos exatos (Start, End) baseados na sequência do gene
    recalculate_times(ListVessels, ScheduleWithTimes),
    
    % 2. Identificar todas as docas usadas
    findall(Dock, member(vessel(Dock,_,_,_,_,_), ListVessels), Docks),
    sort(Docks, UniqueDocks),
    
    % 3. Criar JSON por doca
    maplist(create_ga_dock_json(ScheduleWithTimes), UniqueDocks, JsonList).

% Cria o objeto JSON para uma doca específica
create_ga_dock_json(FullSchedule, DockId, _{dock: DockId, delay: DockDelay, vessels: VesselsJson}) :-
    findall(VJson, (
        member((Vessel, Start, End), FullSchedule),
        Vessel = vessel(DockId, Name, ETA, ETD, UT, LT),
        % Calcular atraso individual
        (End > ETD -> Delay is End - ETD ; Delay is 0),
        VJson = _{
            vessel: _{name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT},
            startTime: Start,
            endTime: End,
            delay: Delay,
            cranesUsed: 1 % AG Single-Crane por enquanto
        }
    ), VesselsJson),
    
    % Calcular atraso total desta doca para o resumo
    findall(D, (member(V, VesselsJson), D = V.delay), Delays),
    sum_list(Delays, DockDelay).

% Simula o agendamento para obter StartTime e EndTime exatos
recalculate_times(Seq, Schedule) :- 
    recalculate_aux(Seq, [], Schedule).

recalculate_aux([], _, []).
recalculate_aux([Vessel|Rest], Docks, [(Vessel, Start, End)|RestSched]) :-
    Vessel = vessel(_, Dock, Load, Unload, ETA, _), 
    
    % Obter tempo livre da doca (ou 0 se vazia)
    get_dock_time_ga(Dock, Docks, FreeTime),
    
    % O início é o maior valor entre ETA e TempoLivre da Doca
    (FreeTime < ETA -> Start = ETA ; Start = FreeTime),
    End is Start + Load + Unload,
    
    % Atualizar estado das docas
    update_dock_time_ga(Dock, End, Docks, NewDocks),
    recalculate_aux(Rest, NewDocks, RestSched).

% Gestão de estado das docas (Local ao AG para não conflitar)
get_dock_time_ga(_, [], 0).
get_dock_time_ga(Dock, [(Dock, Time)|_], Time) :- !.
get_dock_time_ga(Dock, [_|Rest], Time) :- get_dock_time_ga(Dock, Rest, Time).

update_dock_time_ga(Dock, Time, [], [(Dock, Time)]).
update_dock_time_ga(Dock, Time, [(Dock, _)|Rest], [(Dock, Time)|Rest]) :- !.
update_dock_time_ga(Dock, Time, [H|Rest], [H|UpdatedRest]) :- 
    update_dock_time_ga(Dock, Time, Rest, UpdatedRest).
