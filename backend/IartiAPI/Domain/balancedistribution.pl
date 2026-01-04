% ================================================================
% US 4.3.3 - REBALANCEAMENTO DINÂMICO DE NAVIOS (PORT AUTHORITY)
% ================================================================

:- http_handler('/rebalance_docks', handle_rebalance, []).

% 1. Configuração de Docas (ID, Número de Gruas/Capacidade)
doca(d1, 1).
doca(d2, 1).
doca(d3, 2).
doca(d4, 4).

:- dynamic ocupacao_atual_doca/2.

% ================================================================
% LÓGICA PRINCIPAL DE REBALANCEAMENTO
% ================================================================
handle_rebalance(Request) :-
    ( current_predicate(cors_enable/2) -> cors_enable(Request, [origin('*')]) ; true ),
    
    catch(http_parameters(Request, [date(Date, [optional(true)])]), _, Date = '2025-11-14'),
    ( var(Date) -> DataRef = '2025-11-14' ; DataRef = Date ),
    
    % Sincronização de dados externos
    carregar_dados_vessels(DataRef),

    % 1. Extração de dados para análise
    findall(navio(ID, DocaOrig, TUnload, TLoad, ETA, ETD), 
            vessel(ID, DocaOrig, TUnload, TLoad, ETA, ETD), 
            ListaNavios),

    % 2. Baseline: Avaliação do Estado Original
    calcular_atraso_total(ListaNavios, AtrasoOriginal),

    % 3. Execução do Algoritmo de Otimização (Heurística de Slack Time)
    ordenar_por_prioridade_critica(ListaNavios, NaviosOrdenados),
    reiniciar_ocupacao_docas,
    escalonar_navios_nas_docas(NaviosOrdenados, PropostaRebalanceamento),

    % 4. Avaliação do Novo Estado Otimizado
    mapear_para_modelo_calculo(PropostaRebalanceamento, ListaNavios, NaviosOtimizados),
    calcular_atraso_total(NaviosOtimizados, AtrasoOtimizado),

    % 5. Métricas de Eficiência
    GanhoEficiencia is AtrasoOriginal - AtrasoOtimizado,
    (AtrasoOriginal > 0 -> 
        PercentagemMelhoria is (GanhoEficiencia / AtrasoOriginal) * 100 ; 
        PercentagemMelhoria = 0
    ),

    % 6. Resposta JSON
    reply_json(json([
        analise_performance = json([
            delay_original_horas = AtrasoOriginal,
            delay_otimizado_horas = AtrasoOtimizado,
            melhoria_estimada_horas = GanhoEficiencia,
            percentagem_melhoria = PercentagemMelhoria
        ]),
        proposta_rebalanceamento = PropostaRebalanceamento,
        timestamp = "2024-05-22T10:00:00Z"
    ])).

% ================================================================
% CÁLCULO DE MÉTRICAS (KPIs)
% ================================================================



calcular_atraso_total(ListaNavios, TotalAtraso) :-
    findall(Atraso, (
        member(navio(_, _, TU, TL, ETA, ETD), ListaNavios),
        TempoOperacao is TU + TL,
        (ETA + TempoOperacao > ETD -> 
            Atraso is (ETA + TempoOperacao) - ETD ; 
            Atraso = 0)
    ), ListaAtrasos),
    sum_list(ListaAtrasos, TotalAtraso).

% Ordenação por Folga Crítica (Slack Time): (ETD - ETA) - (Tempo Total Carga/Descarga)
% Quanto menor a folga, maior a prioridade de processamento.
ordenar_por_prioridade_critica(Vessels, Ordenados) :-
    findall(Folga-navio(ID, D, TU, TL, ETA, ETD), (
        member(navio(ID, D, TU, TL, ETA, ETD), Vessels),
        Folga is (ETD - ETA) - (TU + TL)
    ), ListaPares),
    keysort(ListaPares, ParesOrdenados),
    findall(V, member(_-V, ParesOrdenados), Ordenados).

% ================================================================
% ESCALONAMENTO DE RECURSOS (HEURÍSTICA DE DISTRIBUIÇÃO)
% ================================================================

escalonar_navios_nas_docas([], []).
escalonar_navios_nas_docas([navio(ID, DocaOriginal, TU, TL, _, _)|Resto], [Alocacao|Outras]) :-
    obter_doca_menor_ocupacao(MelhorDoca),
    doca(MelhorDoca, Gruas),
    
    % Tempo de ocupação efetivo considerando a infraestrutura da doca
    TempoProcessamento is ceiling((TU + TL) / Gruas),
    
    % Atualização do estado dinâmico das docas
    retract(ocupacao_atual_doca(MelhorDoca, CargaAtual)),
    NovaCarga is CargaAtual + TempoProcessamento,
    assertz(ocupacao_atual_doca(MelhorDoca, NovaCarga)),

    Alocacao = json([
        vessel_id = ID,
        de_doca = DocaOriginal,
        para_doca = MelhorDoca,
        tempo_estimado_doca = TempoProcessamento
    ]),
    escalonar_navios_nas_docas(Resto, Outras).

% ================================================================
% HELPERS DE ESTADO E MAPEAMENTO
% ================================================================

mapear_para_modelo_calculo([], _, []).
mapear_para_modelo_calculo([json(Campos)|R], Originais, [navio(ID, DocaNova, TU, TL, ETA, ETD)|Resto]) :-
    member(vessel_id=ID, Campos),
    member(para_doca=DocaNova, Campos),
    member(navio(ID, _, TU, TL, ETA, ETD), Originais),
    mapear_para_modelo_calculo(R, Originais, Resto).

obter_doca_menor_ocupacao(DockID) :-
    findall(Carga-ID, ocupacao_atual_doca(ID, Carga), Cargas),
    sort(1, @=<, Cargas, [(_-DockID)|_]).

reiniciar_ocupacao_docas :-
    retractall(ocupacao_atual_doca(_,_)),
    forall(doca(ID, _), assertz(ocupacao_atual_doca(ID, 0))).

% Carregamento de dados externos (Sincronização com o módulo web)
carregar_dados_vessels(Data) :-
    format(user_error, 'Sincronizando navios aprovados para: ~w~n', [Data]),
    ( catch(get_approved_vessels(Data, Vessels), _, Vessels = []) -> true ; Vessels = [] ),
    retractall(vessel(_,_,_,_,_,_)),
    ( Vessels \= [] -> convert_and_assert_vessels(Vessels) ; true ).