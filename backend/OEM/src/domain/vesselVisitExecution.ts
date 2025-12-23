import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";

// Importa o ID específico
import { VesselVisitExecutionId } from "./vesselVisitExecutionID";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

interface VVEProps {
    vvnId: string;
    vesselIdentifier: string;
    actualArrivalTime: Date;
    creatorUserId: string;
    status: string;
}

export class VesselVisitExecution extends Entity<VVEProps> {

    get id(): UniqueEntityID {
        return this._id;
    }

    get vesselVisitExecutionId(): VesselVisitExecutionId {
        return new VesselVisitExecutionId(this.id.toValue());
    }

    get vvnId(): string {
        return this.props.vvnId;
    }

    get vesselIdentifier(): string {
        return this.props.vesselIdentifier;
    }

    get actualArrivalTime(): Date {
        return this.props.actualArrivalTime;
    }

    get creatorUserId(): string {
        return this.props.creatorUserId;
    }

    get status(): string {
        return this.props.status;
    }

    private constructor(props: VVEProps, id?: UniqueEntityID) {
        super(props, id);
    }

    public static create(
        dto: IVVEDTO,
        id?: UniqueEntityID
    ): Result<VesselVisitExecution> {

        const { vvnId, vesselIdentifier, actualArrivalTime, creatorUserId } = dto;

        if (!vvnId) {
            return Result.fail<VesselVisitExecution>("VVE must reference an existing VVN");
        }

        if (!vesselIdentifier || vesselIdentifier.length === 0) {
            return Result.fail<VesselVisitExecution>("Vessel identifier is required");
        }

        if (!creatorUserId) {
            return Result.fail<VesselVisitExecution>("Creator User ID must be provided");
        }

        const vve = new VesselVisitExecution(
            {
                vvnId,
                vesselIdentifier,
                actualArrivalTime: new Date(actualArrivalTime),
                creatorUserId,
                status: "In Progress"
            },
            id
        );

        return Result.ok<VesselVisitExecution>(vve);
    }
}