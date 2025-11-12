% =========================================================
%  Bibliotecas necessárias
% =========================================================
:- use_module(library(http/thread_httpd)).
:- use_module(library(http/http_dispatch)).
:- use_module(library(http/http_parameters)).
:- use_module(library(http/http_json)).

% =========================================================
%  Associação entre URLs e predicados
% =========================================================
:- http_handler('/', responde_ola, []).
:- http_handler('/lapr5', responde_ola, []).
:- http_handler('/register_user', register_user, []).
:- http_handler('/send_file_post', send_file_post, []).
:- http_handler('/processa_json', processa_json, []).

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
