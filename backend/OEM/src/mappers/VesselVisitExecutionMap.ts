import { Mapper } from "../core/infra/Mapper";
import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";
import { IVVEPersistence } from "../dataschema/IVVEPersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class VesselVisitExecutionMap extends Mapper<VesselVisitExecution> {

    // Converte a Entidade para DTO (Enviar para a SPA)
    public static toDTO(vve: VesselVisitExecution): IVVEDTO {
        return {
            domainId: vve.id.toString(),
            vvnId: vve.vvnId,
            vesselIdentifier: vve.vesselIdentifier,
            actualArrivalTime: vve.actualArrivalTime.toISOString(),
            creatorUserId: vve.creatorUserId,
            status: vve.status
        };
    }

    // Converte os dados da Base de Dados para a Entidade de Domínio (Ler da DB)
    public static toDomain(raw: IVVEPersistence): VesselVisitExecution {
        const vveOrError = VesselVisitExecution.create(
            {
                vvnId: raw.vvnId,
                vesselIdentifier: raw.vesselIdentifier,
                actualArrivalTime: raw.actualArrivalTime.toISOString(), 
                creatorUserId: raw.creatorUserId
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
            status: vve.status
        };
    }
}