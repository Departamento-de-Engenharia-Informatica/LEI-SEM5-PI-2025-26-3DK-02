% ================================================================
% US 4.3.3 - REBALANCEAMENTO DINÂMICO DE NAVIOS (PORT AUTHORITY)
% ================================================================

:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_client)).
:- use_module(library(http/http_cors)).
:- use_module(library(lists)).

:- http_handler('/rebalance_docks', handle_rebalance, []).

:- dynamic doca/2.
:- dynamic vessel/6.
:- dynamic current_dock_load/2.

% ================================================================
% ENDPOINT PRINCIPAL
% ================================================================
handle_rebalance(Request) :-
    cors_enable(Request, [origin('*')]),
    http_parameters(Request, [
        date(Date, [optional(true), default('2025-11-14')])
    ]),

    % 1. Carregar dados reais
    load_real_data_for_date(Date),

    % 2. Criar estrutura interna
    findall(
        navio(ID, Doca, TU, TL, ETA, ETD),
        vessel(ID, Doca, TU, TL, ETA, ETD),
        Vessels
    ),

    % 3. Avaliação original
    calcular_total_delay(Vessels, DelayAntes),

    % 4. Rebalanceamento
    ordenar_por_criticidade(Vessels, Ordenados),
    reset_dock_loads,
    atribuir_guloso(Ordenados, Proposta),

    % 5. Avaliação nova
    transformar_em_navios_reais(Proposta, Vessels, Novos),
    calcular_total_delay(Novos, DelayDepois),

    % 6. Métricas
    Melhoria is DelayAntes - DelayDepois,
    ( DelayAntes > 0
    -> Percentagem is (Melhoria / DelayAntes) * 100
    ;  Percentagem = 0
    ),

    reply_json(_{
        analise_performance: _{
            delay_original_horas: DelayAntes,
            delay_otimizado_horas: DelayDepois,
            melhoria_estimada_horas: Melhoria,
            percentagem_melhoria: Percentagem
        },
        proposta_rebalanceamento: Proposta,
        timestamp: "2024-05-22T10:00:00Z"
    }).

% ================================================================
% CÁLCULO DE DELAY
% ================================================================
calcular_total_delay(Navios, Total) :-
    findall(D,
        (
            member(navio(_, _, TU, TL, ETA, ETD), Navios),
            Tempo is TU + TL,
            ( ETA + Tempo > ETD
            -> D is ETA + Tempo - ETD
            ;  D = 0
            )
        ),
        Ds),
    sum_list(Ds, Total).

% ================================================================
% ORDENAÇÃO POR SLACK TIME
% ================================================================
ordenar_por_criticidade(Vs, Ordenados) :-
    findall(
        Slack-navio(ID,D,TU,TL,ETA,ETD),
        (
            member(navio(ID,D,TU,TL,ETA,ETD), Vs),
            Slack is (ETD - ETA) - (TU + TL)
        ),
        L),
    keysort(L, Sorted),
    findall(V, member(_-V, Sorted), Ordenados).

% ================================================================
% ATRIBUIÇÃO GULOSA
% ================================================================
atribuir_guloso([], []).
atribuir_guloso(
    [navio(ID, DAntiga, TU, TL, ETA, ETD)|R],
    [Json|Out]
) :-
    find_least_loaded_dock(Dock),
    doca(Dock, Cranes),
    Custo is ceiling((TU + TL) / Cranes),

    retract(current_dock_load(Dock, Load)),
    NewLoad is Load + Custo,
    assertz(current_dock_load(Dock, NewLoad)),

    Json = _{
        vessel_id: ID,
        de_doca: DAntiga,
        para_doca: Dock,
        custo_na_doca: Custo
    },
    atribuir_guloso(R, Out).

% ================================================================
% RECONSTRUÇÃO PARA AVALIAÇÃO
% ================================================================
transformar_em_navios_reais([], _, []).
transformar_em_navios_reais(
    [J|R],
    Orig,
    [navio(ID,D,TU,TL,ETA,ETD)|Out]
) :-
    ID = J.vessel_id,
    D  = J.para_doca,
    member(navio(ID,_,TU,TL,ETA,ETD), Orig),
    transformar_em_navios_reais(R, Orig, Out).

% ================================================================
% GESTÃO DE CARGA DAS DOCAS
% ================================================================
find_least_loaded_dock(Dock) :-
    findall(L-D, current_dock_load(D, L), Loads),
    sort(Loads, [_-Dock|_]).

reset_dock_loads :-
    retractall(current_dock_load(_,_)),
    forall(doca(D,_), assertz(current_dock_load(D,0))).

% ================================================================
% CARREGAR DADOS REAIS DO BACKEND
% ================================================================
:- ensure_loaded('teste_web.pl').

load_real_data_for_date(Date) :-
    % Vessels
    get_approved_vessels(Date, Vessels),
    retractall(vessel(_,_,_,_,_,_)),
    assert_all_vessels(Vessels),

    % Docks
    retractall(doca(_,_)),
    findall(D, member(vessel(D,_,_,_,_,_), Vessels), Ds),
    list_to_set(Ds, Unique),

    % Cranes por dock
    forall(
        member(Dock, Unique),
        (
            get_cranes_for_dock(Dock, C),
            assertz(doca(Dock, C))
        )
    ),

    reset_dock_loads.

get_cranes_for_dock(DockId, Num) :-
    format(atom(URL),
        'http://localhost:5000/api/Docks/~w/cranes',
        [DockId]),
    catch(
        http_get(URL, Json, [json(Json), json_object(dict)]),
        _, Json = []
    ),
    length(Json, Num),
    Num > 0, !.

get_cranes_for_dock(_, 1).
