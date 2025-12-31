// src/domain/incidentTypeId.ts
import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class IncidentTypeId extends Entity<any> {

    get id(): UniqueEntityID {
        return this._id;
    }

    public constructor(id?: UniqueEntityID) {
        super(null, id);
    }

    public toString(): string {
        return this._id.toString();
    }
}