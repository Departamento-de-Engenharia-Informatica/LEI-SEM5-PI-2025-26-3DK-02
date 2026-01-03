import { ComplementaryTask } from '../../domain/complementaryTask';
import { ComplementaryTaskId } from '../../domain/complementaryTaskId';

export default interface IComplementaryTaskRepo {
    save(task: ComplementaryTask): Promise<ComplementaryTask>;
    findByDomainId(id: ComplementaryTaskId | string): Promise<ComplementaryTask | null>;
    findByVesselVisitId(vvnId: string): Promise<ComplementaryTask[]>;
    findAll(): Promise<ComplementaryTask[]>;
    deleteByDomainId(id: ComplementaryTaskId | string): Promise<void>;
}

