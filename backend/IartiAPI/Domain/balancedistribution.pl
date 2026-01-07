% ================================================================
% US 4.3.3 - REBALANCEAMENTO 
% ================================================================

:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/http_json)).
:- use_module(library(http/http_client)).
:- use_module(library(http/http_cors)).
:- use_module(library(lists)).

% Definições Dinâmicas
:- dynamic doca/2.
:- dynamic current_dock_free_time/2. 
:- dynamic rebalance_log/5.

:- http_handler('/rebalance_docks', handle_rebalance, []).

% ================================================================
% ENDPOINT PRINCIPAL
% ================================================================
handle_rebalance(Request) :-
    cors_enable(Request, [methods([get, post, options])]),
    
    http_parameters(Request, [
        date(Date, [atom, optional(true), default('2026-12-14')]),
        officer_id(OfficerID, [atom, optional(true), default('admin')])
    ]),

    load_real_data_for_date(Date),

    % Extraímos os navios para processamento
    findall(navio(VesselName, DockTerm, ETA, ETD, TU, TL), 
            vessel(DockTerm, VesselName, ETA, ETD, TU, TL), 
            Vessels),

    ( Vessels == []
    -> reply_json(_{status: "error", message: "Nenhum navio encontrado", date: Date})
    ;  
       % 1. Calcular Delay Real Original (Simulando fila na doca atual)
       calcular_total_delay(Vessels, DelayAntes),

       % 2. Rebalanceamento Otimizado (Timeline-aware)
       ordenar_por_criticidade(Vessels, Ordenados),
       reset_dock_loads,
       atribuir_por_disponibilidade(Ordenados, Proposta),

       % 3. Avaliação da nova configuração
       aplicar_proposta_em_lista(Proposta, Vessels, Novos),
       calcular_total_delay(Novos, DelayDepois),

       registrar_logs(Proposta, OfficerID),

       preparar_proposta_json(Proposta, PropostaFormatada),

       Melhoria is DelayAntes - DelayDepois,
       reply_json(_{
           analise_performance: _{
               data_consultada: Date,
               delay_original_horas: DelayAntes,
               delay_otimizado_horas: DelayDepois,
               melhoria_estimada_horas: Melhoria
           },
           proposta_rebalanceamento: PropostaFormatada,
           status: "success"
       })
    ).

% ================================================================
% CÁLCULO DE DELAY REAL
% ================================================================

% Calcula o delay total somando o tempo de espera real em cada doca
calcular_total_delay(Navios, Total) :-
    % Ordenar por ETA para processar quem chega primeiro
    sort(3, =<, Navios, Ordenados),
    simular_fila(Ordenados, [], 0, Total).

simular_fila([], _, Acc, Acc).
simular_fila([navio(_, DId, ETA, ETD, TU, TL)|T], EstadoDocas, Acc, Total) :-
    % Ver quando a doca DId fica livre (default 0)
    (member(DId-Livre, EstadoDocas) -> true ; Livre = 0),
    
    % Gruas da doca (default 1 se não encontrar)
    (doca(DId, Cranes) -> true ; Cranes = 1),
    
    % Início é o maior entre a chegada e a doca estar livre
    (ETA > Livre -> Inicio = ETA ; Inicio = Livre),
    Duracao is ceiling((TU + TL) / Cranes),
    Fim is Inicio + Duracao,
    
    % Atraso é a diferença entre quando acaba e o ETD
    (Fim > ETD -> DelayNavio is Fim - ETD ; DelayNavio = 0),
    
    % Atualizar timeline desta doca e acumular delay
    atualizar_estado_docas(DId, Fim, EstadoDocas, NovoEstado),
    NovoAcc is Acc + DelayNavio,
    simular_fila(T, NovoEstado, NovoAcc, Total).

atualizar_estado_docas(DId, Fim, [], [DId-Fim]).
atualizar_estado_docas(DId, Fim, [DId-_|T], [DId-Fim|T]) :- !.
atualizar_estado_docas(DId, Fim, [H|T], [H|R]) :- atualizar_estado_docas(DId, Fim, T, R).

% ================================================================
% ATRIBUIÇÃO OTIMIZADA 
% ================================================================

atribuir_por_disponibilidade([], []).
atribuir_por_disponibilidade([navio(ID, DAntiga, ETA, ETD, TU, TL)|R], [Res|Out]) :-
    % Encontrar todas as docas e calcular a hora de saída em cada uma
    findall(HoraSaida-DId, (
        doca(DId, Cranes),
        current_dock_free_time(DId, Livre),
        (ETA > Livre -> Inicio = ETA ; Inicio = Livre),
        Duracao is ceiling((TU + TL) / Cranes),
        HoraSaida is Inicio + Duracao
    ), Opcoes),
    
    % Ordenar por hora de saída 
    sort(Opcoes, [MelhorSaida-MelhorDoca|_]),
    
    % Atualizar quando a doca volta a estar livre
    retract(current_dock_free_time(MelhorDoca, _)),
    assertz(current_dock_free_time(MelhorDoca, MelhorSaida)),

    Res = _{
        vessel_id: ID,
        original_dock: DAntiga,
        new_dock: MelhorDoca,
        estimated_departure: MelhorSaida
    },
    atribuir_por_disponibilidade(R, Out).

% ================================================================
% AUXILIARES E FIXES
% ================================================================

ordenar_por_criticidade(Vs, Ordenados) :-
    findall(Slack-navio(ID,D,ETA,ETD,TU,TL), (
        member(navio(ID,D,ETA,ETD,TU,TL), Vs),
        Slack is (ETD - ETA) - (TU + TL)
    ), L),
    keysort(L, Sorted),
    findall(V, member(_-V, Sorted), Ordenados).

reset_dock_loads :-
    retractall(current_dock_free_time(_,_)),
    forall(doca(D,_), assertz(current_dock_free_time(D, 0))).

term_to_atom_id(dock(ID), ID) :- !.
term_to_atom_id(ID, ID).

preparar_proposta_json([], []).
preparar_proposta_json([P|Ps], [Out|Resto]) :-
    term_to_atom_id(P.original_dock, OrigId),
    term_to_atom_id(P.new_dock, NewId),
    Out = _{
        vessel_id: P.vessel_id,
        original_dock: OrigId,
        new_dock: NewId,
        estimated_cost: P.estimated_departure % Agora devolvemos a hora de saída estimada
    },
    preparar_proposta_json(Ps, Resto).

aplicar_proposta_em_lista([], _, []).
aplicar_proposta_em_lista([P|Ps], Originais, [navio(ID, NewD, ETA, ETD, TU, TL)|Resto]) :-
    ID = P.vessel_id,
    NewD = P.new_dock,
    member(navio(ID, _, ETA, ETD, TU, TL), Originais),
    aplicar_proposta_em_lista(Ps, Originais, Resto).

registrar_logs([], _).
registrar_logs([P|Ps], OfficerID) :-
    get_time(TS),
    term_to_atom_id(P.original_dock, Orig),
    term_to_atom_id(P.new_dock, New),
    assertz(rebalance_log(TS, OfficerID, P.vessel_id, Orig, New)),
    registrar_logs(Ps, OfficerID).

load_real_data_for_date(Date) :-
    retractall(vessel(_,_,_,_,_,_)),
    retractall(doca(_,_)),
    (get_approved_vessels(Date, Vessels) -> assert_all_vessels(Vessels) ; true),
    
    findall(D, vessel(D,_,_,_,_,_), Ds),
    list_to_set(Ds, UniqueDocks),
    forall(member(Dock, UniqueDocks), (
        get_cranes_for_dock(Dock, C),
        assertz(doca(Dock, C))
    )),
    reset_dock_loads.

get_cranes_for_dock(DockTerm, Num) :-
    term_to_atom_id(DockTerm, Id),
    format(atom(URL), 'http://localhost:5000/api/Docks/~w/cranes', [Id]),
    catch((http_get(URL, Json, [json_object(dict)]), length(Json, Num)), _, Num = 1),
    (Num > 0 -> true ; Num = 1).