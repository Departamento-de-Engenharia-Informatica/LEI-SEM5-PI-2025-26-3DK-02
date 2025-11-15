% =========================================================
%  Módulo Multi-Crane completo
%  Baseado na lógica single-crane
% =========================================================
:- dynamic shortest_delay_multi/2.

% -----------------------------
% schedule_auto/3
% Tenta single-crane, e se houver atraso, tenta multi-crane
% SeqAuto = lista (Vessel, Start, End, CranesUsed)
% DelayAuto = total delay
% CranesUsed = número máximo de gruas usadas
% -----------------------------
schedule_auto(SeqAuto, DelayAuto, CranesUsed) :-
    % Primeiro tenta single-crane
    findall(V, vessel(V,_,_,_,_), LV),
    obtain_seq_shortest(SeqSingleTriplets, DelaySingle),
    ( DelaySingle =:= 0 ->
        % Se não há atraso, retorna a solução single-crane
        add_cranes_info(SeqSingleTriplets, 1, SeqAuto),
        DelayAuto = 0,
        CranesUsed = 1
    ;
        % Caso haja atraso, permite múltiplas gruas
        MaxCranes = 3,  % Configurável
        findall(Seq, multi_crane_seq(LV, MaxCranes, Seq), SeqCandidates),
        % Calcula atraso total e intensidade de gruas para cada candidato
        map_list_to_pairs(delay_and_crane_score, SeqCandidates, Scores),
        % Ordena por menor atraso e menor uso de gruas
        keysort(Scores, Sorted),
        Sorted = [ _-BestSeq | _],
        best_multi_crane_delay(BestSeq, DelayAuto, CranesUsed),
        SeqAuto = BestSeq
    ).

% -----------------------------
% Gera sequências possíveis respeitando número máximo de gruas
% -----------------------------
multi_crane_seq(LV, MaxCranes, SeqWithCranes) :-
    permutation(LV, Perm),
    assign_cranes(Perm, MaxCranes, SeqWithCranes).

% -----------------------------
% assign_cranes/3
% Calcula start/end e número de gruas usadas
% -----------------------------
assign_cranes(LV, MaxCranes, SeqWithCranes) :-
    assign_cranes_aux(LV, MaxCranes, [], SeqRev),
    reverse(SeqRev, SeqWithCranes).

assign_cranes_aux([], _, Acc, Acc).
assign_cranes_aux([V|Rest], MaxCranes, Acc, Seq) :-
    vessel(V, AT, _, UT, LT),
    % Calcula start considerando gruas disponíveis
    find_overlaps(Acc, AT, UT, LT, Overlaps),
    length(Overlaps, L),
    CranesUsed is max(1, L+1),
    (CranesUsed > MaxCranes -> CranesUsedFinal = MaxCranes ; CranesUsedFinal = CranesUsed),
    % Start time: se há conflito, começa após último fim
    ( Overlaps = [] -> Tin = AT
    ; findall(Tend, member((_,_,Tend,_), Overlaps), Ends),
      max_list(Ends, LastEnd),
      Tin is max(AT, LastEnd+1)
    ),
    Tend is Tin + UT + LT - 1,
    assign_cranes_aux(Rest, MaxCranes, [(V, Tin, Tend, CranesUsedFinal)|Acc], Seq).

% -----------------------------
% find_overlaps/4
% Retorna navios que estão ativos no mesmo intervalo
% -----------------------------
find_overlaps(Seq, AT, UT, LT, Overlaps) :-
    End is AT + UT + LT - 1,
    include(overlaps(AT, End), Seq, Overlaps).

overlaps(Start, End, (_, S, E, _)) :-
    S =< End, E >= Start.

% -----------------------------
% Calcula atraso total e intensidade de uso de gruas
% -----------------------------
delay_and_crane_score(Seq, Score) :-
    sum_delays_multi_crane(Seq, TotalDelay, MaxCranesUsed),
    Score is TotalDelay*1000 + MaxCranesUsed.  % pondera atraso mais que gruas

sum_delays_multi_crane(Seq, TotalDelay, MaxCranesUsed) :-
    sum_delays_multi_aux(Seq, 0, 0, TotalDelay, 0, MaxCranesUsed).

sum_delays_multi_aux([], TDAcc, CranesAcc, TDAcc, MaxCranesAcc, MaxCranesAcc) :- !.
sum_delays_multi_aux([(V,_,Tend,Cranes)|Rest], TDAcc, _, TotalDelay, MaxCranesAcc, MaxCranesUsed) :-
    vessel(V,_,DT,_,_),
    Tdep is Tend + 1,
    (Tdep > DT -> Delay is Tdep - DT ; Delay = 0),
    MaxCranesNew is max(MaxCranesAcc, Cranes),
    TDAccNew is TDAcc + Delay,
    sum_delays_multi_aux(Rest, TDAccNew, 0, TotalDelay, MaxCranesNew, MaxCranesUsed).

% -----------------------------
% Adiciona informação de gruas à lista single-crane
% -----------------------------
add_cranes_info([], _, []).
add_cranes_info([(V,Tin,Tend)|Rest], Cranes, [(V,Tin,Tend,Cranes)|RestWithCranes]) :-
    add_cranes_info(Rest, Cranes, RestWithCranes).

% -----------------------------
% best_multi_crane_delay/3
% Extrai delay e gruas do melhor candidato
% -----------------------------
best_multi_crane_delay(Seq, TotalDelay, MaxCranesUsed) :-
    sum_delays_multi_crane(Seq, TotalDelay, MaxCranesUsed).
