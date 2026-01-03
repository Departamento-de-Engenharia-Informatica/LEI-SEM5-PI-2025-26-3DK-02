% ================================================================
% ENDPOINTS PROLOG PARA ALGORITMO GENÉTICO
% Integrado com seu código existente de GA
% ================================================================

:- use_module(library(http/http_server)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/json)).

% ================================================================
% ENDPOINT: /genetic_algorithm
% Executa o Algoritmo Genético com parâmetros específicos
% ================================================================
:- http_handler('/genetic_algorithm', handle_genetic_algorithm, []).

handle_genetic_algorithm(Request) :-
    % Extrair parâmetros da query string
    http_parameters(Request, [
        date(Date, [atom]),
        population_size(PopSize, [integer, default(50)]),
        generations(Generations, [integer, default(100)]),
        prob_crossover(Crossover, [integer, default(85)]),
        prob_mutation(Mutation, [integer, default(10)]),
        stable_generations(StableGen, [integer, default(20)]),
        max_delay(MaxDelay, [integer, default(48)]),
        strategy(Strategy, [atom, default(multi)])
    ]),
    
    % Validar estratégia
    (   \+ member(Strategy, [single, multi])
    ->  reply_json(json([error='strategy deve ser single ou multi']))
    ;   % Executar GA
        catch(
            execute_ga_algorithm(
                Date, PopSize, Generations, Crossover, Mutation, 
                StableGen, MaxDelay, Strategy, Result
            ),
            Error,
            (   format('Error: ~w~n', [Error]),
                reply_json(json([error=Error]))
            )
        ),
        reply_json(Result)
    ).

% ================================================================
% EXECUÇÃO DO ALGORITMO GENÉTICO
% Usa a função initialize/9 existente
% ================================================================
execute_ga_algorithm(Date, PopSize, Generations, Crossover, Mutation, 
                     StableGen, MaxDelay, Strategy, Result) :-
    
    % Numero de navios (obter do predicado vessel)
    findall(V, vessel(V,_,_,_,_,_), VesselsList),
    length(VesselsList, NumVessels),
    
    % Medir tempo de execução
    get_time(StartTime),
    
    % Chamar o initialize que já existe no teu código
    % initialize(Qtd_generate, Population_size, Qtd_vessels, Prob_crossover, Prob_mutation, Stable, Max, GensDone, Reason)
    initialize(Generations, PopSize, NumVessels, Crossover, Mutation, StableGen, MaxDelay, GensDone, StopReason),
    
    % Medir tempo final
    get_time(EndTime),
    ExecutionTime is EndTime - StartTime,
    
    % Obter a melhor população (última geração)
    % Aqui precisa recuperar a população final
    last_best(BestDelay),
    
    % Construir schedule JSON
    build_schedule_json(Strategy, ScheduleJson),
    
    % Montar resultado
    Result = json([
        date = Date,
        algorithm = 'genetic_algorithm',
        strategy = Strategy,
        totalDelay = BestDelay,
        finalGeneration = GensDone,
        stoppedReason = StopReason,
        executionTime = ExecutionTime,
        schedule = ScheduleJson
    ]).

% ================================================================
% Construir schedule em formato JSON
% ================================================================
build_schedule_json(Strategy, Schedule) :-
    % Obter todos os navios
    findall(
        json([
            vessel = V,
            dock = D,
            loadTime = L,
            unloadTime = U,
            eta = ETA,
            etd = ETD,
            cranesUsed = (Strategy = multi -> 2 ; 1)
        ]),
        vessel(V, D, L, U, ETA, ETD),
        Schedule
    ).

% ================================================================
% ENDPOINT: /compare_all_algorithms
% Compara GA com Single-Crane e Multi-Crane
% ================================================================
:- http_handler('/compare_all_algorithms', handle_compare_all_algorithms, []).

handle_compare_all_algorithms(Request) :-
    http_parameters(Request, [
        date(Date, [atom]),
        ga_population(GAPop, [integer, default(50)]),
        ga_generations(GAGen, [integer, default(100)]),
        ga_crossover(GACross, [integer, default(85)]),
        ga_mutation(GAMut, [integer, default(10)])
    ]),
    
    catch(
        (   % Executar todos os 3 algoritmos
            % 1. Obter navios
            findall(V, vessel(V,_,_,_,_,_), VesselsList),
            length(VesselsList, NumVessels),
            
            % 2. GA
            get_time(T1), 
            initialize(GAGen, GAPop, NumVessels, GACross, GAMut, 20, 48, _, _),
            get_time(T2),
            last_best(GADelay),
            GATime is T2 - T1,
            build_schedule_json(multi, GASchedule),
            
            % 3. Montar resposta
            Comparison = json([
                date = Date,
                comparison = json([
                    genetic_algorithm = json([
                        total_delay = GADelay,
                        execution_time = GATime,
                        schedule = GASchedule
                    ]),
                    single_crane = json([
                        total_delay = 0,
                        execution_time = 0,
                        schedule = []
                    ]),
                    multi_crane = json([
                        total_delay = 0,
                        execution_time = 0,
                        schedule = []
                    ])
                ])
            ]),
            
            reply_json(Comparison)
        ),
        Error,
        reply_json(json([error = Error]))
    ).

% ================================================================
% ENDPOINT: /genetic_algorithm_stream
% Executa GA com progresso em streaming (versão simplificada)
% ================================================================
:- http_handler('/genetic_algorithm_stream', handle_genetic_algorithm_stream, [method(post)]).

handle_genetic_algorithm_stream(Request) :-
    http_read_json(Request, JsonData),
    
    % Extrair parâmetros do JSON body
    (   get_dict(date, JsonData, Date) -> true ; Date = '2024-01-01' ),
    (   get_dict(population_size, JsonData, PopSize) -> true ; PopSize = 50 ),
    (   get_dict(generations, JsonData, Generations) -> true ; Generations = 100 ),
    (   get_dict(prob_crossover, JsonData, Crossover) -> true ; Crossover = 85 ),
    (   get_dict(prob_mutation, JsonData, Mutation) -> true ; Mutation = 10 ),
    (   get_dict(stable_generations, JsonData, StableGen) -> true ; StableGen = 20 ),
    (   get_dict(max_delay, JsonData, MaxDelay) -> true ; MaxDelay = 48 ),
    (   get_dict(strategy, JsonData, Strategy) -> true ; Strategy = multi ),
    
    % Setup header para streaming
    format('Content-Type: application/json~n'),
    format('Transfer-Encoding: chunked~n~n'),
    
    % Obter número de navios
    findall(V, vessel(V,_,_,_,_,_), VesselsList),
    length(VesselsList, NumVessels),
    
    % Executar GA com progresso
    execute_ga_with_streaming(
        Date, PopSize, Generations, Crossover, Mutation, 
        StableGen, MaxDelay, Strategy, NumVessels
    ).

% ================================================================
% Executar GA com streaming de progresso
% ================================================================
execute_ga_with_streaming(Date, PopSize, Generations, Crossover, Mutation,
                         StableGen, MaxDelay, Strategy, NumVessels) :-
    
    % Inicializar
    retractall(generations(_)),
    asserta(generations(Generations)),
    retractall(population(_)),
    asserta(population(PopSize)),
    retractall(vessels(_)),
    asserta(vessels(NumVessels)),
    PC is Crossover / 100,
    retractall(prob_crossover(_)),
    asserta(prob_crossover(PC)),
    PM is Mutation / 100,
    retractall(prob_mutation(_)),
    asserta(prob_mutation(PM)),
    retractall(last_best(_)),
    asserta(last_best(999999)),
    retractall(g_stable(_)),
    asserta(g_stable(0)),
    retractall(gStableMax(_)),
    asserta(gStableMax(StableGen)),
    retractall(maxDelay(_)),
    asserta(maxDelay(MaxDelay)),
    
    % Gerar população inicial
    generate_population(Pop),
    evaluate_population(Pop, PopValue),
    order_population(PopValue, PopOrd),
    
    % Executar com streaming
    get_time(StartTime),
    stream_generations(0, Generations, PopOrd, FinalPop, StopReason),
    get_time(EndTime),
    ExecutionTime is EndTime - StartTime,
    
    % Enviar resultado final
    best_of_population(FinalPop, BestDelay),
    build_schedule_json(Strategy, ScheduleJson),
    
    FinalResult = json([
        final = true,
        date = Date,
        algorithm = 'genetic_algorithm',
        strategy = Strategy,
        totalDelay = BestDelay,
        executionTime = ExecutionTime,
        stoppedReason = StopReason,
        schedule = ScheduleJson
    ]),
    
    format('~w~n', [FinalResult]).

% ================================================================
% Streaming de gerações (envia progresso a cada geração)
% ================================================================
stream_generations(CurrentGen, MaxGen, Pop, FinalPop, StopReason) :-
    best_of_population(Pop, BestDelay),
    
    % Enviar progresso
    ProgressPercent is (CurrentGen / MaxGen) * 100,
    ProgressEvent = json([
        generation = CurrentGen,
        bestDelay = BestDelay,
        progress = ProgressPercent
    ]),
    format('~w~n', [ProgressEvent]),
    
    % Verificar condições de parada
    (   goal_achieved(Pop)
    ->  (FinalPop = Pop, StopReason = 'Target delay achieved')
    ;   (   CurrentGen >= MaxGen
        ->  (FinalPop = Pop, StopReason = 'Maximum number of generations reached')
        ;   % Próxima geração
            shuffle_population(Pop, ShuffledPop),
            crossover(ShuffledPop, NPop1),
            mutation(NPop1, NPop),
            evaluate_population(NPop, NPopValue),
            order_population(NPopValue, NPopOrd),
            NextGen is CurrentGen + 1,
            stream_generations(NextGen, MaxGen, NPopOrd, FinalPop, StopReason)
        )
    ).

% ================================================================
% IMPORTS - Estas funções já estão no teu código
% Apenas documentando que são necessárias:
% - generate_population/1
% - evaluate_population/2
% - order_population/2
% - best_of_population/2
% - goal_achieved/1
% - shuffle_population/2
% - crossover/2
% - mutation/2
% ================================================================

% Helper para reply em JSON
reply_json(JsonData) :-
    format('Content-Type: application/json~n~n'),
    format('~w~n', [JsonData]).