// src/domain/incident.ts
import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";
import { IncidentId } from "./incidentId";

interface IncidentProps {
    incidentTypeId: string;
    description: string;
    severity: 'minor' | 'major' | 'critical';
    status: 'active' | 'resolved';
    startTime: Date;
    endTime?: Date;
    durationMinutes?: number;
    responsibleUserId: string;
    affectedVVEIds: string[];
}

export class Incident extends Entity<IncidentProps> {

    get id(): UniqueEntityID {
        return this._id;
    }

    get incidentId(): IncidentId {
        return new IncidentId(this.id.toValue());
    }

    get incidentTypeId(): string { return this.props.incidentTypeId; }
    get description(): string { return this.props.description; }
    get severity(): string { return this.props.severity; }
    get status(): string { return this.props.status; }
    get startTime(): Date { return this.props.startTime; }
    get endTime(): Date | undefined { return this.props.endTime; }
    get durationMinutes(): number | undefined { return this.props.durationMinutes; }
    get responsibleUserId(): string { return this.props.responsibleUserId; }
    get affectedVVEIds(): string[] { return this.props.affectedVVEIds; }

    private constructor(props: IncidentProps, id?: UniqueEntityID) {
        super(props, id);
    }
    
     // Resolve o incidente e calcula automaticamente a duração em minutos.
    public resolve(endTime: Date): Result<void> {
        if (endTime < this.props.startTime) {
            return Result.fail("End time cannot be before start time");
        }

        this.props.endTime = endTime;
        this.props.status = 'resolved';

        const diffMs = this.props.endTime.getTime() - this.props.startTime.getTime();
        this.props.durationMinutes = Math.floor(diffMs / 60000);

        return Result.ok();
    }

     // Associa VVEs específicas ao incidente
    public associateVVEs(vveIds: string[]): void {
        const uniqueIds = new Set([...this.props.affectedVVEIds, ...vveIds]);
        this.props.affectedVVEIds = Array.from(uniqueIds);
    }

    
     // Remove associação de uma VVE
    public detachVVE(vveId: string): void {
        this.props.affectedVVEIds = this.props.affectedVVEIds.filter(id => id !== vveId);
    }

    public static create(
        props: IncidentProps,
        id?: UniqueEntityID
    ): Result<Incident> {

        if (!props.incidentTypeId) {
            return Result.fail<Incident>("Incident Type is required");
        }

        if (!props.description || props.description.length === 0) {
            return Result.fail<Incident>("Description is required");
        }

        if (!props.responsibleUserId) {
            return Result.fail<Incident>("Responsible user (creator) is required");
        }

        const incident = new Incident({
            ...props,
            status: props.status || 'active',
            affectedVVEIds: props.affectedVVEIds || []
        }, id);

        return Result.ok<Incident>(incident);
    }
}