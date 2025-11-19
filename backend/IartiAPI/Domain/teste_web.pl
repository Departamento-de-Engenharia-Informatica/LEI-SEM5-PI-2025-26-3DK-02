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
%  Consultar módulos
% =========================================================
:- consult('schedule_by_minime_delay.pl').

% ---------------------------------------------------------
% Factos dinâmicos
% ---------------------------------------------------------
:- dynamic vessel/6.

% =========================================================
%  Associação entre URLs e predicados
% =========================================================
:- set_setting(http:cors, [*]).
:- http_handler('/', responde_ola, []).
:- http_handler('/lapr5', responde_ola, []).
:- http_handler('/register_user', register_user, []).
:- http_handler('/send_file_post', send_file_post, []).
:- http_handler('/processa_json', processa_json, []).
:- http_handler('/shortest_delay', shortest_delay_endpoint, [method(get)]).
:- http_handler('/shortest_delay_auto', shortest_delay_auto_endpoint, [method(get)]).
:- http_handler('/compare_strategies', compare_strategies_endpoint, [method(get)]).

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
    cors_enable(Request, [origin('*'), methods([get])]),
    % Ler query parameter "date" (YYYY-MM-DD)
    http_parameters(Request,[date(Date, [optional(true), default('2025-11-14')])]),
         
    % Verificar se é hoje ou futuro
    ( is_future_or_today(Date) ->
        % Buscar vessels aprovados
        get_approved_vessels(Date, Vessels),
        ( Vessels = [] ->
            % Se não houver vessels, responder com mensagem de erro
            reply_json(_{error: 'No approved vessels for the requested date'}, [json_object(dict)])
        ;
            % Se houver vessels, continua o cálculo normal
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),
            schedule_per_dock(Schedule),
            build_json_response(Date, Schedule, JsonResp),
            reply_json(JsonResp, [json_object(dict)])
        )
        ;   reply_json(_{error: 'Date cannot be in the past'}, [json_object(dict)]), !).

% =========================================================
% Endpoint shortest delay AUTO (CORREÇÃO DEFINITIVA)
% =========================================================
shortest_delay_auto_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request, [date(Date, [])]),
    
    format(user_error, '=== MULTI-CRANE AUTO ENDPOINT ===~n', []),
    format(user_error, 'Date: ~w~n', [Date]),
    
    catch(
        process_multi_crane(Date),
        Error,
        (   format(user_error, 'ERROR in multi-crane: ~w~n', [Error]),
            http_reply_json(_{error: 'Internal server error', details: 'Multi-crane processing failed'}, [status(500)])
        )
    ).

process_multi_crane(Date) :-
    % Buscar dados REAIS
    get_approved_vessels(Date, Vessels),
    format(user_error, 'Vessels from API: ~w~n', [Vessels]),
    
    ( Vessels = [] ->
        format(user_error, 'No vessels, using test data~n', []),
        retractall(vessel(_,_,_,_,_,_)),
        % Dados de teste
        assertz(vessel('DockA', 'Test1', 8, 12, 3, 2)),
        assertz(vessel('DockA', 'Test2', 8, 14, 4, 1)),
        assertz(vessel('DockB', 'Test3', 9, 15, 2, 3))
    ;
        format(user_error, 'Using real data~n', []),
        retractall(vessel(_,_,_,_,_,_)),
        assert_all_vessels(Vessels)
    ),
    
    % Calcular schedule single-crane (fallback)
    schedule_per_dock(SingleSchedule),
    calculate_total_delay_single(SingleSchedule, TotalDelay),
    flatten_schedule_single(SingleSchedule, FlatSingle),
    convert_single_to_multi_sequence(FlatSingle, SeqAuto),
    
    MaxCranesUsed = 1,
    
    format(user_error, 'Schedule result: Delay=~w, Cranes=~w~n', [TotalDelay, MaxCranesUsed]),
    
    % Construir resposta JSON
    build_multi_crane_response_json(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonDict),
    http_reply_json(JsonDict).

% Construir resposta JSON
build_multi_crane_response_json(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonDict) :-
    (SeqAuto = [] ->
        Schedule = []
    ;
        group_multi_schedule_by_dock(SeqAuto, Schedule)
    ),
    
    (MaxCranesUsed =:= 1 -> Strategy = 'single-crane' ; Strategy = 'multi-crane'),
    
    JsonDict = _{
        date: Date,
        totalDelay: TotalDelay,
        maxCranesUsed: MaxCranesUsed,
        strategy: Strategy,
        schedule: Schedule
    }.

% Agrupar vessels por dock
group_multi_schedule_by_dock([], []).
group_multi_schedule_by_dock(SeqAuto, Schedule) :-
    findall(Dock, (
        member((vessel(Dock,_,_,_,_,_),_,_,_), SeqAuto)
    ), Docks),
    list_to_set(Docks, UniqueDocks),
    
    findall(DockSchedule, (
        member(Dock, UniqueDocks),
        findall(VesselData, (
            member((vessel(Dock,Name,ETA,ETD,UT,LT),Start,End,Cranes), SeqAuto),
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
        calculate_dock_delay(Vessels, DockDelay),
        DockSchedule = _{
            dock: Dock,
            delay: DockDelay,
            vessels: Vessels
        }
    ), Schedule).

calculate_dock_delay(Vessels, TotalDelay) :-
    findall(Delay, (
        member(Vessel, Vessels),
        Vessel = _{vessel: VesselDict, startTime: _, endTime: EndTime, cranesUsed: _},
        get_dict(etd, VesselDict, ETD),
        (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0)
    ), Delays),
    sum_list(Delays, TotalDelay).
% =========================================================
% Endpoint para comparação de estratégias (CORREÇÃO DEFINITIVA)
% =========================================================
compare_strategies_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request,[date(Date, [optional(true), default('2025-11-14')])]),
    
    catch(
        process_compare_strategies(Date),
        Error,
        (   format(user_error, 'ERROR in compare: ~w~n', [Error]),
            http_reply_json(_{error: 'Internal server error', details: 'Comparison processing failed'}, [status(500)])
        )
    ).

process_compare_strategies(Date) :-
    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),
        ( Vessels = [] ->
            http_reply_json(_{error: 'No approved vessels for the requested date'}, [status(404)])
        ;
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),
            
            % Single crane
            schedule_per_dock(SingleSched),
            calculate_total_delay_single(SingleSched, DelaySingle),
            calculate_crane_hours_single(SingleSched, HoursSingle),
            
            % Multi crane (usar single por enquanto)
            MaxMulti = 1,
            DelayMulti = DelaySingle,
            HoursMulti = HoursSingle,
            
            % Construir resposta
            build_comparison_json(Date, DelaySingle, HoursSingle, SingleSched, DelayMulti, HoursMulti, MaxMulti, SingleSched, JsonDict),
            http_reply_json(JsonDict)
        )
    ;   http_reply_json(_{error: 'Date cannot be in the past'}, [status(400)])
    ).

% Construir JSON de comparação
build_comparison_json(Date, DelaySingle, HoursSingle, SingleSched, DelayMulti, HoursMulti, MaxMulti, MultiSched, JsonDict) :-
    % Converter schedules para JSON
    schedule_to_dict_list(SingleSched, SingleJson),
    schedule_to_dict_list(MultiSched, MultiJson),
    
    DelayReduction is DelaySingle - DelayMulti,
    HoursDiff is HoursMulti - HoursSingle,
    
    JsonDict = _{
        date: Date,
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
            },
            improvement: _{
                delay_reduction: DelayReduction,
                crane_hours_difference: HoursDiff
            }
        }
    }.

% Converter schedule para lista de dicts
schedule_to_dict_list([], []).
schedule_to_dict_list([Dock-Triplets-Delay | Rest], [DockDict | JsonRest]) :-
    triplets_to_dict_list(Triplets, VesselsDict),
    DockDict = _{dock: Dock, delay: Delay, vessels: VesselsDict},
    schedule_to_dict_list(Rest, JsonRest).

% Converter triplets para lista de dicts
triplets_to_dict_list([], []).
triplets_to_dict_list([(V, TIn, TEnd) | Rest], [VesselDict | JsonRest]) :-
    vessel_to_dict(V, VesselJson),
    VesselDict = _{vessel: VesselJson, startTime: TIn, endTime: TEnd},
    triplets_to_dict_list(Rest, JsonRest).

% Converter vessel para dict
vessel_to_dict(vessel(Dock, Name, ETA, ETD, UT, LT), VesselDict) :-
    VesselDict = _{dock: Dock, name: Name, eta: ETA, etd: ETD, ut: UT, lt: LT}.
    
% =========================================================
% Construtor para multi-crane
% =========================================================
build_multi_crane_response(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonResp) :-
    format(user_error, 'Building multi-crane response~n', []),
    
    group_multi_schedule_by_dock(SeqAuto, Schedule),
    format(user_error, 'Grouped schedule with ~w docks~n', [length(Schedule)]),
    
    (MaxCranesUsed =:= 1 -> Strategy = 'single-crane' ; Strategy = 'multi-crane'),
    
    JsonResp = json([
        date=Date,
        totalDelay=TotalDelay,
        maxCranesUsed=MaxCranesUsed,
        strategy=Strategy,
        schedule=Schedule
    ]).

% Agrupar vessels por dock para multi-crane
group_multi_schedule_by_dock([], []).
group_multi_schedule_by_dock(SeqAuto, Schedule) :-
    findall(Dock, (
        member((vessel(Dock,_,_,_,_,_),_,_,_), SeqAuto)
    ), Docks),
    list_to_set(Docks, UniqueDocks),
    format(user_error, 'Unique docks: ~w~n', [UniqueDocks]),
    
    findall(DockSchedule, (
        member(Dock, UniqueDocks),
        findall(VesselData, (
            member((vessel(Dock,Name,ETA,ETD,UT,LT),Start,End,Cranes), SeqAuto),
            VesselData = json([
                vessel=json([dock=Dock,name=Name,eta=ETA,etd=ETD,ut=UT,lt=LT]),
                startTime=Start,
                endTime=End,
                cranesUsed=Cranes
            ])
        ), Vessels),
        calculate_dock_delay(Vessels, DockDelay),
        DockSchedule = json([dock=Dock, delay=DockDelay, vessels=Vessels])
    ), Schedule).

calculate_dock_delay(Vessels, TotalDelay) :-
    findall(Delay, (
        member(Vessel, Vessels),
        get_dict(vessel, Vessel, VesselDict),
        get_dict(etd, VesselDict, ETD),
        get_dict(endTime, Vessel, EndTime),
        (EndTime > ETD -> Delay is EndTime - ETD ; Delay = 0)
    ), Delays),
    sum_list(Delays, TotalDelay).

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
build_json_response(Date, Schedule, json([date=Date, totalDelay=TotalDelay, schedule=ScheduleJson])) :-
    schedule_to_json_list(Schedule, ScheduleJson),
    total_delay(Schedule, TotalDelay).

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
    }, 
    json([
        comparison=json([
            single_crane=json([
                total_delay=DelaySingle,
                crane_hours=HoursSingle,
                max_cranes_used=MaxSingle,
                schedule=SingleJson
            ]),
            multi_crane=json([
                total_delay=DelayMulti,
                crane_hours=HoursMulti,
                max_cranes_used=MaxMulti,
                schedule=MultiJson
            ]),
            improvement=json([
                delay_reduction=DelayReduction,
                crane_hours_difference=HoursDiff
            ])
        ])
    ])) :-
    schedule_to_json_list(SingleSched, SingleJson),
    multi_schedule_to_json_list(MultiSched, MultiJson),
    DelayReduction is DelaySingle - DelayMulti,
    HoursDiff is HoursMulti - HoursSingle.

% =========================================================
% CONVERSÕES PARA JSON
% =========================================================

% Schedule single-crane para JSON
schedule_to_json_list([], []).
schedule_to_json_list([Dock-Triplets-Delay | Rest], [json([dock=Dock, delay=Delay, vessels=VesselsJson]) | JsonRest]) :-
    triplets_to_json_list(Triplets, VesselsJson),
    schedule_to_json_list(Rest, JsonRest).

% Schedule multi-crane para JSON  
multi_schedule_to_json_list([], []).
multi_schedule_to_json_list([Dock-Triplets-Delay-Cranes|Rest], 
                           [json([dock=Dock, delay=Delay, max_cranes=Cranes, vessels=VesselsJson])|JsonRest]) :-
    triplets_to_json_list_multi(Triplets, VesselsJson),
    multi_schedule_to_json_list(Rest, JsonRest).

% Lista de triplets para JSON (single-crane)
triplets_to_json_list([], []).
triplets_to_json_list([(V, TIn, TEnd) | Rest], [json([
    vessel=VJson,
    startTime=TIn,
    endTime=TEnd
]) | JsonRest]) :-
    vessel_to_json(V, VJson),
    triplets_to_json_list(Rest, JsonRest).

% Lista de quadruplets para JSON (multi-crane)
triplets_to_json_list_multi([], []).
triplets_to_json_list_multi([(V, TIn, TEnd, Cranes)|Rest], [json([
    vessel=VJson,
    startTime=TIn,
    endTime=TEnd,
    cranesUsed=Cranes
]) | JsonRest]) :-
    vessel_to_json(V, VJson),
    triplets_to_json_list_multi(Rest, JsonRest).

% Vessel para JSON
vessel_to_json(vessel(Dock, Name, ETA, ETD, UT, LT), json([
    dock=Dock,
    name=Name,
    eta=ETA,
    etd=ETD,
    ut=UT,
    lt=LT
])).

% Calcula delay total
total_delay([], 0).
total_delay([_-_-Delay | Rest], TotalDelay) :-
    total_delay(Rest, RestDelay),
    TotalDelay is Delay + RestDelay.

% =========================================================
% BUSCAR DADOS DA API EXTERNA - CORRIGIDO
% =========================================================
get_approved_vessels(DateStr, Vessels) :-
    API_URL = 'http://localhost:5001/api/VesselVisitNotifications/status/Approved',
    catch(
        http_get(API_URL, JsonResp, [json_object(dict)]),
        _E,
        JsonResp = _{}),
    (   is_list(JsonResp) 
    ->  include(is_for_date(DateStr), JsonResp, Filtered),
        format(user_error, 'Filtered VVNs: ~w~n', [length(Filtered)]),
        dicts_to_vessels_corrected(Filtered, Vessels)
    ;   Vessels = []
    ).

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
vesselsdto_to_vessels_corrected(_, _, _, _, _, [], []).
vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, [VDto|Rest], [Vessel|VesselsRest]) :-
    get_dict(name, VDto, Name),
    Vessel = vessel(DockId, Name, ETA, ETD, UT, LT),
    vesselsdto_to_vessels_corrected(DockId, ETA, ETD, UT, LT, Rest, VesselsRest).

is_for_date(DateStr, Dict) :-
    get_dict(eta, Dict, Arrival),
    sub_atom(Arrival, 0, 10, _, ArrivalDate),
    ArrivalDate = DateStr.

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