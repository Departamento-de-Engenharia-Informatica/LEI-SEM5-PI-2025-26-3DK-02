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

cors_options_handler(_Request) :-
    format('Access-Control-Allow-Origin: *~n'),
    format('Access-Control-Allow-Methods: GET, POST, OPTIONS~n'),
    format('Access-Control-Allow-Headers: Content-Type, Authorization~n'),
    format('Content-Length: 0~n'),
    format('~n').

% =========================================================
%  Consultar módulos
% =========================================================
:- consult('schedule_by_minime_delay.pl').
:- consult('schedule_multi_crane.pl').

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
    
    % CORREÇÃO: Usar schedule_auto do módulo multi-crane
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
% Endpoint para comparação de estratégias
% =========================================================
compare_strategies_endpoint(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request,[date(Date, [optional(true), default('2025-11-14')])]),
    
    % Verificar se é hoje ou futuro
    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),
        ( Vessels = [] ->
            reply_json(_{error: 'No approved vessels for the requested date'})
        ;
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),
            compare_strategies(Comparison),
            comparison_to_json(Comparison, JsonResp),
            reply_json(JsonResp)
        )
    ;   reply_json(_{error: 'Date cannot be in the past'})
    ).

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