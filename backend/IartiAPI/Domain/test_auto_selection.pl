:- consult(auto_selection).

test_auto :-
    Vessels = [
        vessel(dock1, a, 1, 10, 3, 1),
        vessel(dock1, b, 2, 8, 2, 1),
        vessel(dock1, c, 3, 9, 2, 1)
    ],
    auto_schedule(
        Vessels,
        _{ time_limit: 5 },
        Result
    ),
    writeln(Result).
