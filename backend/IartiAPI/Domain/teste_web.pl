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
:- use_module(schedule_multi_crane).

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
% Endpoint shortest delay AUTO (CORRIGIDO)
% =========================================================
shortest_delay_auto_endpoint(Request) :-
    cors_enable(Request, [origin('*'), methods([get])]),
    % REMOVER ESTA LINHA: format('Content-type: application/json~n~n'),
    http_parameters(Request, [date(Date, [])]),
    
    format(user_error, '=== FORÇANDO DADOS MULTI-CRANE TESTE ===~n', []),
    
    % LIMPAR todos os vessels existentes
    retractall(vessel(_,_,_,_,_,_)),
    
    % ADICIONAR APENAS dados de teste multi-crane
    assertz(vessel('DockA', 'Critical1', 8, 11, 3, 1)),
    assertz(vessel('DockA', 'Critical2', 8, 12, 3, 1)),   % MESMO ETA para forçar conflito
    assertz(vessel('DockA', 'Critical3', 8, 13, 3, 1)),   % MESMO ETA para forçar conflito
    assertz(vessel('DockB', 'Critical4', 8, 10, 4, 1)),
    
    format(user_error, 'Vessels carregados: ~w~n', [vessel(_,_,_,_,_,_)]),
    
    % Calcular schedule automático
    schedule_auto(SeqAuto, TotalDelay, MaxCranesUsed),
    format(user_error, 'Resultado: Delay=~w, MaxCranes=~w~n', [TotalDelay, MaxCranesUsed]),
    format(user_error, 'Schedule: ~w~n', [SeqAuto]),
    
    % Construir resposta - O reply_json JÁ define o content-type automaticamente
    build_json_response_auto(Date, TotalDelay, MaxCranesUsed, SeqAuto, JsonResp),
    reply_json(JsonResp).
% =========================================================
% Endpoint para comparação de estratégias
% =========================================================
compare_strategies_endpoint(Request) :-
    cors_enable(Request, [origin('*'), methods([get])]),
    http_parameters(Request,[date(Date, [optional(true), default('2025-11-14')])]),
    
    % Verificar se é hoje ou futuro
    ( is_future_or_today(Date) ->
        get_approved_vessels(Date, Vessels),
        ( Vessels = [] ->
            reply_json(_{error: 'No approved vessels for the requested date'}, [json_object(dict)])
        ;
            retractall(vessel(_,_,_,_,_,_)),
            assert_all_vessels(Vessels),
            compare_strategies(Comparison),
            comparison_to_json(Comparison, JsonResp),
            reply_json(JsonResp, [json_object(dict)])
        )
    ;   reply_json(_{error: 'Date cannot be in the past'}, [json_object(dict)]), !
    ).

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

% Para auto (single -> multi)
build_json_response_auto(Date, TotalDelay, MaxCranesUsed, SeqAuto, json([
    date=Date,
    totalDelay=TotalDelay,
    maxCranesUsed=MaxCranesUsed,
    strategy=Strategy,
    schedule=Schedule
])) :-
    (MaxCranesUsed =:= 1 -> Strategy = 'single-crane' ; Strategy = 'multi-crane'),
    triplets_to_json_list_multi(SeqAuto, Schedule).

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
        dicts_to_vessels(Filtered, VesselLists),
        flatten(VesselLists, Vessels)
    ;   Vessels = []
    ).

dicts_to_vessels([], []).
dicts_to_vessels([Dict|Rest], [Vessels|RestVessels]) :-
    dict_to_vessels(Dict, Vessels),
    dicts_to_vessels(Rest, RestVessels).
    
is_for_date(DateStr, Dict) :-
    get_dict(eta, Dict, Arrival),
    sub_atom(Arrival, 0, 10, _, ArrivalDate),
    ArrivalDate = DateStr.

dict_to_vessels(Dict, Vessels) :-
    get_dict(assignedDockId, Dict, DockId),
    get_dict(eta, Dict, ETAAtom),
    get_dict(etd, Dict, ETDAtom),
    % AT = hora do ETA
    sub_string(ETAAtom, 11, 2, _, ATs), atom_number(ATs, AT),
    % DT = tempo em horas desde o início do dia
    parse_datetime_to_hours(ETAAtom, ETDAtom, DT),
    % UT e LT
    get_dict(containersInfo, Dict, Containers),
    ( member(C, Containers), get_dict(type, C, 1) -> get_dict(processingTime, C, UT) ; UT = 0 ),
    ( member(C2, Containers), get_dict(type, C2, 0) -> get_dict(processingTime, C2, LT) ; LT = 0 ),
    % VesselsDto
    get_dict(vesselsDto, Dict, VList),
    vesselsdto_to_vessels(DockId, AT, DT, UT, LT, VList, Vessels).
    
vesselsdto_to_vessels(_, _, _, _, _, [], []).
vesselsdto_to_vessels(DI, AT, DT, UT, LT, [VDto|Rest], [vessel(DI, Name, AT, DT, UT, LT)|VesselsRest]) :-
    vessel_from_vesselDto(DI, AT, DT, UT, LT, VDto, Name),
    vesselsdto_to_vessels(DI, AT, DT, UT, LT, Rest, VesselsRest).
    
vessel_from_vesselDto(_, _, _, _, _, VesselDto, Name) :-
    get_dict(name, VesselDto, N),
    ( N = '' -> Name = 'Unknown' ; Name = N ).

% Calcula diferença entre ETA e ETD em horas
parse_datetime_to_hours(ETAAtom, ETDAtom, DT) :-
    % Extrair ano, mês e dia do ETA
    sub_string(ETAAtom, 0, 4, _, ETA_YearS), atom_number(ETA_YearS, ETA_Year),
    sub_string(ETAAtom, 5, 2, _, ETA_MonthS), atom_number(ETA_MonthS, ETA_Month),
    sub_string(ETAAtom, 8, 2, _, ETA_DayS), atom_number(ETA_DayS, ETA_Day),
    
    % Extrair ano, mês, dia e hora do ETD
    sub_string(ETDAtom, 0, 4, _, ETD_YearS), atom_number(ETD_YearS, ETD_Year),
    sub_string(ETDAtom, 5, 2, _, ETD_MonthS), atom_number(ETD_MonthS, ETD_Month),
    sub_string(ETDAtom, 8, 2, _, ETD_DayS), atom_number(ETD_DayS, ETD_Day),
    sub_string(ETDAtom, 11, 2, _, ETD_HourS), atom_number(ETD_HourS, ETD_Hour),
    
    % Converter datas para dias absolutos desde ano 0 (aproximado)
    date_to_days(ETA_Year, ETA_Month, ETA_Day, ETA_Days),
    date_to_days(ETD_Year, ETD_Month, ETD_Day, ETD_Days),
    
    % DT = diferença em horas desde meia noite do dia de saida
    DaysDiff is ETD_Days - ETA_Days,
    DT is DaysDiff * 24 + ETD_Hour.
    
% Converte uma data para número aproximado de dias desde ano 0
date_to_days(Year, Month, Day, Days) :-
    Days is Year * 365 + Month * 30 + Day.