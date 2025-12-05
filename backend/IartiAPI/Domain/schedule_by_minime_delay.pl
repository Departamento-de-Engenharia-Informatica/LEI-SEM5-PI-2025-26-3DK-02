% Seq com delay mais pequeno que pode ser alterada ao longo do programa
% para evitar erros
:-dynamic shortest_delay/2.
:- use_module(generic_algorithm_vessels).

%Metodo que retorna seq de navios com o tempo de chegada e saida
sequence_tmp(LV, SeqVessels) :-
    sequence_tmp_aux(0, LV, SeqVessels).

sequence_tmp_aux(_, [], []).
sequence_tmp_aux(PrevEnd, [vessel(Dock, Nome, ETA, ETD, UT, LT)|LV],
                  [(vessel(Dock, Nome, ETA, ETD, UT, LT), Tin, Tend)|SeqVessels]) :-
    ((ETA > PrevEnd, !, Tin is ETA); Tin is PrevEnd + 1),
    Tend is Tin + UT + LT,
    sequence_tmp_aux(Tend, LV, SeqVessels).

% Metodo que soma a quantidade total de tempo perdido que é a diferença
% do tempo em que saiu em comparação com o ETD
sum_delays([], 0).
sum_delays([(vessel(_, _, _, ETD, _, _), _, Tend)|SeqTmp], Delay) :-
    Tdep = Tend,
    ((Tdep > ETD, !, RA is Tdep - ETD); RA is 0),
    sum_delays(SeqTmp, RR),
    Delay is RA + RR.

% Metodo que compara delay com o melhor encontrado
compare_delay(SeqTriplets, S) :-
    shortest_delay(_, SLower),
    ((S < SLower, !, retract(shortest_delay(_, _)), asserta(shortest_delay(SeqTriplets, S))); true).

% Metodo que obtem a sequencia para menor delay do conjunto de vessls de uma doca
obtain_seq_shortest_dock(Vessels, SeqBest, DelayBest) :-
    asserta(shortest_delay(_, 100000)),
    permutation(Vessels, SeqV),
    sequence_tmp(SeqV, SeqTriplets),
    sum_delays(SeqTriplets, Delay),
    compare_delay(SeqTriplets, Delay),
    fail.
obtain_seq_shortest_dock(_, SeqBest, DelayBest) :-
    retract(shortest_delay(SeqBest, DelayBest)).

% Método que agrupa os navios por doca
group_vessels_by_dock(Vessels, DockGroups) :-
    findall(Dock, member(vessel(Dock, _, _, _, _, _), Vessels), DocksDup),
    remove_duplicates(DocksDup, Docks),
    findall(Dock-Vs, (
        member(Dock, Docks),
        findall(vessel(Dock, Nome, ETA, ETD, UT, LT),
                member(vessel(Dock, Nome, ETA, ETD, UT, LT), Vessels),
                Vs)
    ), DockGroups).

% Metodo que retira duplicados
remove_duplicates([], []).
remove_duplicates([X|Xs], [X|Ys]) :-
    \+ member(X, Xs),
    remove_duplicates(Xs, Ys).
remove_duplicates([X|Xs], Ys) :-
    member(X, Xs),
    remove_duplicates(Xs, Ys).
    
% Calcula schedule para todas as docas
schedule_per_dock(Schedule) :-
    findall(vessel(Dock, Nome, ETA, ETD, UT, LT),
            vessel(Dock, Nome, ETA, ETD, UT, LT), Vessels),
    group_vessels_by_dock(Vessels, DockGroups),
    findall(Dock-Seq-Delay, (
        member(Dock-Vs, DockGroups),
        obtain_seq_shortest_dock(Vs, Seq, Delay)
    ), Schedule).
    
    % Wrapper para compatibilidade com o servidor Web
    schedule_per_dock_ga(NumCranes, params(NG, PS, TimeLimit), Schedule) :-
        % 1. Buscar todos os vessels ativos (factos dinâmicos carregados)
        findall(vessel(Dock, Name, ETA, ETD, UT, LT), 
                vessel(Dock, Name, ETA, ETD, UT, LT), 
                AllVessels),
        
        % 2. Agrupar por Doca (Reutiliza lógica existente ou faz manual)
        % (Assumindo que tens group_vessels_by_dock disponível do schedule_by_minime_delay)
        schedule_by_minime_delay:group_vessels_by_dock(AllVessels, DockGroups),
        
        % 3. Aplicar o AG para cada doca
        findall(Dock-BestSeq-BestDelay, (
            member(Dock-DockVessels, DockGroups),
            % Chama o predicado principal do AG
            generic_algorithm_vessels:solve_dock_ga(DockVessels, NumCranes, NG, PS, TimeLimit, (BestSeq, BestDelay))
        ), Schedule).