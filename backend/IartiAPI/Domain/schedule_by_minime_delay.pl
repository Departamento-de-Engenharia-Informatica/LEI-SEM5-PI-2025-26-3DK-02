
% Seq com delay mais pequeno que pode ser alterada ao longo do programa
% para evitar erros
:-dynamic shortest_delay/2.

%Metodo que retorna seq de navios com o tempo de chegada e saida
sequence_tmp(LV, SeqVessels) :- sequence_tmp_aux(0, LV, SeqVessels).
sequence_tmp_aux(_,[],[]).
sequence_tmp_aux(PrevEnd, [V|LV],[(V,Tin,Tend)|SeqVessels]) :-
    vessel(V,AT,_,UT,LT),
    ((AT > PrevEnd,!,Tin is AT);Tin is PrevEnd + 1), Tend is Tin + UT + LT - 1,
    sequence_tmp_aux(Tend,LV,SeqVessels).


% Metodo que soma a quantidade total de tempo perdido que é a diferença
% do tempo em que saiu em comparação com o ETD
sum_delays([],0).
sum_delays([(V,_,Tend)|SeqTmp],R) :- vessel(V,_,DT,_,_),
    Tdep is Tend + 1,
    ((Tdep > DT,!,RA is Tdep - DT);RA is 0),
    sum_delays(SeqTmp,RR),
    R is RA + RR.

% Metodo que obtem o caminho mais curto e o tempo de atraso
% correspondente e substitui no shortest_delay
obtain_seq_shortest(SeqBetter, Delay):-
    (obtain_seq_shortest_delay1;true),
    retract(shortest_delay(SeqBetter, Delay)).


obtain_seq_shortest_delay1:-
    asserta(shortest_delay(_,100000)),
    findall(V,vessel(V,_,_,_,_),LV),!,
    permutation(LV,SeqV), %predicado prolog que retorna todas as combinações de vessels
    sequence_tmp(SeqV,SeqTriplets),
    %vessels no formato que queremos
    sum_delays(SeqTriplets,S), 
    compare_delay(SeqTriplets,S), 
    fail. %força backtraking para obter todas as sequências

compare_delay(SeqTriplets,S):-
 shortest_delay(_,SLower),
    ((S<SLower,!,retract(shortest_delay(_,_)),asserta(shortest_delay(SeqTriplets,S)));true). %Se o novo delay for menor troca o shortest_delay (SLower é o delay no shortest_delay)
