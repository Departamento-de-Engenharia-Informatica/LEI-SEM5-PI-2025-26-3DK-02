// src/domain/executedOperationId.ts
import { Entity } from "../core/domain/Entity";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class ExecutedOperationId extends Entity<any> {

    get id(): UniqueEntityID {
        return this._id;
    }

    public constructor(id?: UniqueEntityID) {
        super(null, id);
    }

    public static create(id?: UniqueEntityID): ExecutedOperationId {
        return new ExecutedOperationId(id);
    }
}