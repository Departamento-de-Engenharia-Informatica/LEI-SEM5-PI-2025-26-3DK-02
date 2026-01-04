import { Mapper } from "../core/infra/Mapper";
import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";
import { IVVEPersistence } from "../dataschema/IVVEPersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { ExecutedOperationMap } from "./ExecutedOperationMap";

export class VesselVisitExecutionMap extends Mapper<VesselVisitExecution> {

    // Converte a Entidade para DTO (Enviar para a SPA)
        public static toDTO(vve: VesselVisitExecution): IVVEDTO {

        // if entity has persisted metrics, expose them directly
        const persistedMetrics = (vve as any).metrics;

        if (persistedMetrics) {
            return {
                domainId: vve.id.toString(),
                vvnId: vve.vvnId,
                vesselIdentifier: vve.vesselIdentifier,
                actualArrivalTime: vve.actualArrivalTime.toISOString(),
                creatorUserId: vve.creatorUserId,
                status: vve.status,
                executedOperations: vve.executedOperations.map(op =>
                    ExecutedOperationMap.toDTO(op)
                ),
                plannedDockId: vve.props.plannedDockId,
                actualBerthTime: vve.props.actualBerthTime
                    ? vve.props.actualBerthTime.toISOString()
                    : undefined,
                actualDockId: vve.props.actualDockId,
                actualUnberthTime: vve.props.actualUnberthTime ? vve.props.actualUnberthTime.toISOString() : undefined,
                actualPortDepartureTime: vve.props.actualPortDepartureTime ? vve.props.actualPortDepartureTime.toISOString() : undefined,
                auditLogs: vve.props.auditLogs,
                notes: vve.props.notes,
                metrics: {
                    totalTurnaroundMinutes: persistedMetrics.totalTurnaroundMinutes ?? null,
                    berthOccupancyMinutes: persistedMetrics.berthOccupancyMinutes ?? null,
                    waitingForBerthMinutes: persistedMetrics.waitingForBerthMinutes ?? null,
                    arrivalDelayMinutes: persistedMetrics.arrivalDelayMinutes ?? null,
                    departureDelayMinutes: persistedMetrics.departureDelayMinutes ?? null,
                    operationsDelayMinutes: persistedMetrics.operationsDelayMinutes ?? null,
                }
            } as IVVEDTO;
        }

        // compute metrics
        const arrivalMs = vve.actualArrivalTime.getTime();

        // last operation end (ms) as proxy for departure time
        const opEndTimes = vve.executedOperations
            .map(op => op.actualEndTime)
            .filter((t): t is number => t !== undefined && t !== null);

        const lastOpEndMs = opEndTimes.length > 0 ? Math.max(...opEndTimes) : undefined;

        const actualBerthMs = vve.props.actualBerthTime ? vve.props.actualBerthTime.getTime() : undefined;
        const actualUnberthMs = vve.props.actualUnberthTime ? vve.props.actualUnberthTime.getTime() : undefined;
        const actualPortDepartureMs = vve.props.actualPortDepartureTime ? vve.props.actualPortDepartureTime.getTime() : undefined;

        // prefer explicit port departure/unberth times when available; otherwise fallback to last operation end
        const effectiveUnberthMs = (actualUnberthMs !== undefined) ? actualUnberthMs : lastOpEndMs;
        const effectivePortDepartureMs = (actualPortDepartureMs !== undefined) ? actualPortDepartureMs : (lastOpEndMs !== undefined ? lastOpEndMs : actualUnberthMs);

        // fallback for berth start: prefer actualBerthTime, else use first operation start (if any), else use arrival
        const opStartTimes = vve.executedOperations
            .map(op => op.actualStartTime)
            .filter((t): t is number => t !== undefined && t !== null);
        const firstOpStartMs = opStartTimes.length > 0 ? Math.min(...opStartTimes) : undefined;
        // Important: the Completion Dialog uses actualBerthTime if present, otherwise arrival as the preview base.
        // To keep server-side metrics consistent with what the user previewed in the dialog, prefer arrivalMs
        // over firstOpStartMs when actualBerthTime is missing.
        const effectiveBerthStartMs = (actualBerthMs !== undefined) ? actualBerthMs : (arrivalMs !== undefined ? arrivalMs : firstOpStartMs);

        const toMinutes = (start?: number, end?: number) => {
            if (start === undefined || end === undefined) return null;
            const diff = Math.round((end - start) / 60000);
            return diff >= 0 ? diff : null;
        };

        const totalTurnaroundMinutes = toMinutes(arrivalMs, effectivePortDepartureMs);
        const berthOccupancyMinutes = toMinutes(effectiveBerthStartMs, effectiveUnberthMs);
        const waitingForBerthMinutes = toMinutes(arrivalMs, effectiveBerthStartMs);

        // operations delay (sum of operation delays in ms -> minutes). ExecutedOperation.delayHours returns ms per current domain implementation
        const operationsDelayMs = vve.executedOperations
            .map(op => op.delayHours || 0)
            .reduce((a, b) => a + b, 0);
        const operationsDelayMinutes = operationsDelayMs ? Math.round(operationsDelayMs / 60000) : null;

        return {
            domainId: vve.id.toString(),
            vvnId: vve.vvnId,
            vesselIdentifier: vve.vesselIdentifier,
            actualArrivalTime: vve.actualArrivalTime.toISOString(),
            creatorUserId: vve.creatorUserId,
            status: vve.status,
            executedOperations: vve.executedOperations.map(op =>
                ExecutedOperationMap.toDTO(op)
            ),
            plannedDockId: vve.props.plannedDockId,
            actualBerthTime: vve.props.actualBerthTime
                ? vve.props.actualBerthTime.toISOString()
                : undefined,
            actualDockId: vve.props.actualDockId,
            actualUnberthTime: vve.props.actualUnberthTime ? vve.props.actualUnberthTime.toISOString() : undefined,
            actualPortDepartureTime: vve.props.actualPortDepartureTime ? vve.props.actualPortDepartureTime.toISOString() : undefined,
            auditLogs: vve.props.auditLogs,
            notes: vve.props.notes,
            metrics: {
                totalTurnaroundMinutes,
                berthOccupancyMinutes,
                waitingForBerthMinutes,
                arrivalDelayMinutes: null,
                departureDelayMinutes: null,
                operationsDelayMinutes
            }
        };
    } 


    // Converte os dados da Base de Dados para a Entidade de Domínio (Ler da DB)
    public static toDomain(raw: IVVEPersistence): VesselVisitExecution {
                const vveOrError = VesselVisitExecution.create(
            {
                vvnId: raw.vvnId,
                vesselIdentifier: raw.vesselIdentifier,
                actualArrivalTime: raw.actualArrivalTime.toISOString(),
                creatorUserId: raw.creatorUserId,
                status: raw.status,
                plannedDockId: raw.plannedDockId ?? 'UNKNOWN',
                actualBerthTime: raw.actualBerthTime
                    ? raw.actualBerthTime.toISOString()
                    : undefined,
                actualDockId: raw.actualDockId,
                // use raw as any for newly added optional fields to avoid type mismatch in older snapshots
                actualUnberthTime: (raw as any).actualUnberthTime ? (raw as any).actualUnberthTime.toISOString() : undefined,
                actualPortDepartureTime: (raw as any).actualPortDepartureTime ? (raw as any).actualPortDepartureTime.toISOString() : undefined,
                auditLogs: raw.auditLogs ?? [],
                notes: raw.notes ?? [],
                executedOperations: raw.executedOperations?.map(opRaw => ({
                    domainId: opRaw.domainId,
                    plannedOperationId: opRaw.plannedOperationId,
                    dock: opRaw.dock,
                    vesselName: opRaw.vesselName,
                    plannedStartTime: opRaw.plannedStartTime,
                    plannedEndTime: opRaw.plannedEndTime,
                    actualStartTime: opRaw.actualStartTime,
                    actualEndTime: opRaw.actualEndTime,
                    cranesUsed: opRaw.cranesUsed,
                    status: opRaw.status,
                    executedBy: opRaw.executedBy,
                    timestamp: opRaw.timestamp.toISOString()
                })) || [],
                // include persisted metrics when present
                metrics: (raw as any).metrics || undefined
            },
            new UniqueEntityID(raw.domainId)
        );


        vveOrError.isFailure ? console.log(vveOrError.error) : '';

        return vveOrError.isSuccess ? vveOrError.getValue() : null;
    }

    // Converte a Entidade para o formato da Base de Dados (Guardar na DB)
        public static toPersistence(vve: VesselVisitExecution): IVVEPersistence {
        const out: any = {
            domainId: vve.id.toString(),
            vvnId: vve.vvnId,
            vesselIdentifier: vve.vesselIdentifier,
            actualArrivalTime: vve.actualArrivalTime,
            creatorUserId: vve.creatorUserId,
            status: vve.status,
            executedOperations: vve.executedOperations.map(op =>
                ExecutedOperationMap.toPersistence(op)
            ),
            plannedDockId: vve.props.plannedDockId,
            actualBerthTime: vve.props.actualBerthTime,
            actualDockId: vve.props.actualDockId,
            // newly added optional fields
            actualUnberthTime: vve.props.actualUnberthTime,
            actualPortDepartureTime: vve.props.actualPortDepartureTime,
            auditLogs: vve.props.auditLogs,
            notes: vve.props.notes,
            metrics: (vve as any).metrics || undefined
        };

        return out as IVVEPersistence;
     }

}