import { Service, Inject } from 'typedi';
import { Model, Document } from 'mongoose';
import IComplementaryTaskRepo from '../services/IRepos/IComplementaryTaskRepo';
import { ComplementaryTask } from '../domain/complementaryTask';
import { ComplementaryTaskId } from '../domain/complementaryTaskId';
import { ComplementaryTaskMap } from '../mappers/ComplementaryTaskMap';
import { IComplementaryTaskPersistence } from '../dataschema/IComplementaryTaskPersistence';

@Service()
export default class ComplementaryTaskRepo implements IComplementaryTaskRepo {
    constructor(
        @Inject('complementaryTaskSchema') private complementaryTaskSchema: Model<IComplementaryTaskPersistence & Document>,
    ) { }

    public async save(task: ComplementaryTask): Promise<ComplementaryTask> {
        const query = { domainId: task.id.toString() };
        const taskDocument = await this.complementaryTaskSchema.findOne(query);

        try {
            if (taskDocument === null) {
                const raw = ComplementaryTaskMap.toPersistence(task);
                const created = await this.complementaryTaskSchema.create(raw);
                return ComplementaryTaskMap.toDomain(created);
            } else {
                taskDocument.vesselVisitId = task.vesselVisitId;
                taskDocument.categoryId = task.categoryId;
                taskDocument.title = task.title;
                taskDocument.description = task.description;
                taskDocument.startTime = task.startTime;
                taskDocument.endTime = task.endTime;
                taskDocument.runsInParallel = task.runsInParallel;

                await taskDocument.save();
                return task;
            }
        } catch (err) {
            throw err;
        }
    }

    public async findByDomainId(id: ComplementaryTaskId | string): Promise<ComplementaryTask | null> {
        const query = { domainId: id.toString() };
        const record = await this.complementaryTaskSchema.findOne(query);
        if (record) return ComplementaryTaskMap.toDomain(record);
        return null;
    }

    public async findByVesselVisitId(vvnId: string): Promise<ComplementaryTask[]> {
        const records = await this.complementaryTaskSchema.find({ vesselVisitId: vvnId });
        return records.map(r => ComplementaryTaskMap.toDomain(r));
    }

    public async findAll(): Promise<ComplementaryTask[]> {
        const records = await this.complementaryTaskSchema.find();
        return records.map(r => ComplementaryTaskMap.toDomain(r));
    }

    public async deleteByDomainId(id: ComplementaryTaskId | string): Promise<void> {
        await this.complementaryTaskSchema.findOneAndDelete({ domainId: id.toString() });
    }
}

