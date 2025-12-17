% =========================================================
%  RESULT  OEM JSON
% =========================================================

result_to_oem_json(Date, Result, OEMJson) :-
    Result = result{
        algorithm: Algorithm,
        schedule: Schedule,
        delay: _TotalDelay,
        time: Time
    },

    get_time(Now),
    stamp_date_time(Now, DateTime, 'UTC'),
    format_time(atom(CreatedAt), '%FT%TZ', DateTime),

    schedule_to_oem_plans(Schedule, Plans),

    OEMJson = _{
        operationDate: Date,
        algorithm: Algorithm,
        metadata: _{
            createdAt: CreatedAt,
            author: 'PlanningSystem',
            computationTime: Time
        },
        plans: Plans
    }.

schedule_to_oem_plans([], []).
schedule_to_oem_plans([Dock-Triplets-DockDelay | Rest], [Plan | PlansRest]) :-
    triplets_to_oem_operations(Triplets, Operations),

    Plan = _{
        dock: Dock,
        totalDelay: DockDelay,
        operations: Operations
    },

    schedule_to_oem_plans(Rest, PlansRest).

triplets_to_oem_operations([], []).
triplets_to_oem_operations(
    [(vessel(_, Name, ETA, ETD, _UT, _LT), Start, End) | Rest],
    [Op | OpsRest]
) :-
    Op = _{
        vessel: _{
            name: Name,
            eta: ETA,
            etd: ETD
        },
        startTime: Start,
        endTime: End,
        resources: _{
            cranes: 1
        }
    },

    triplets_to_oem_operations(Rest, OpsRest).

