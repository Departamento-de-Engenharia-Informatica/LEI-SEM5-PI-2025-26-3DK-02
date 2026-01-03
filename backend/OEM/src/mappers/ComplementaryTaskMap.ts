import { Mapper } from '../core/infra/Mapper';
import { ComplementaryTask } from '../domain/complementaryTask';
import IComplementaryTaskDTO from '../dto/IComplementaryTaskDTO';
import { IComplementaryTaskPersistence } from '../dataschema/IComplementaryTaskPersistence';

export class ComplementaryTaskMap extends Mapper<ComplementaryTask> {

    public static toDTO(task: ComplementaryTask): IComplementaryTaskDTO {
        return {
            id: task.id.toString(),
            vesselVisitId: task.vesselVisitId,
            categoryId: task.categoryId,
            title: task.title,
            description: task.description,
            startTime: task.startTime,
            endTime: task.endTime,
            runsInParallel: task.runsInParallel,
        } as IComplementaryTaskDTO;
    }

    public static toDomain(raw: any | IComplementaryTaskPersistence): ComplementaryTask {
        const { domainId, vesselVisitId, categoryId, title, description, startTime, endTime, runsInParallel } = raw;
        const dto: IComplementaryTaskDTO = {
            id: domainId,
            vesselVisitId,
            categoryId,
            title,
            description,
            startTime,
            endTime,
            runsInParallel,
        } as IComplementaryTaskDTO;

        const taskOrError = ComplementaryTask.create(dto as IComplementaryTaskDTO, undefined as any);
        return taskOrError.isSuccess ? taskOrError.getValue() : null as any;
    }

    public static toPersistence(task: ComplementaryTask): IComplementaryTaskPersistence {
        return {
            domainId: task.id.toString(),
            vesselVisitId: task.vesselVisitId,
            categoryId: task.categoryId,
            title: task.title,
            description: task.description,
            startTime: task.startTime,
            endTime: task.endTime,
            runsInParallel: task.runsInParallel,
        } as IComplementaryTaskPersistence;
    }
}

