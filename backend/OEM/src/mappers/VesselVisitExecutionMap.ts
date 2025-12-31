import { Mapper } from "../core/infra/Mapper";
import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";
import { IVVEPersistence } from "../dataschema/IVVEPersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { ExecutedOperationMap } from "./ExecutedOperationMap";

export class VesselVisitExecutionMap extends Mapper<VesselVisitExecution> {

    // Converte a Entidade para DTO (Enviar para a SPA)
        public static toDTO(vve: VesselVisitExecution): IVVEDTO {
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
            auditLogs: vve.props.auditLogs,
            notes: vve.props.notes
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
                })) || []
            },
            new UniqueEntityID(raw.domainId)
        );


        vveOrError.isFailure ? console.log(vveOrError.error) : '';

        return vveOrError.isSuccess ? vveOrError.getValue() : null;
    }

    // Converte a Entidade para o formato da Base de Dados (Guardar na DB)
        public static toPersistence(vve: VesselVisitExecution): IVVEPersistence {
        return {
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
            auditLogs: vve.props.auditLogs,
            notes: vve.props.notes
        };
    }

}