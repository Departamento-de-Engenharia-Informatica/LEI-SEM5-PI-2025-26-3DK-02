import IComplementaryTaskDTO from '../../dto/IComplementaryTaskDTO';
import { Result } from '../../core/logic/Result';

export default interface IComplementaryTaskService {
    createTask(dto: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>>;
    updateTask(dto: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>>;
    getTaskById(id: string): Promise<Result<IComplementaryTaskDTO>>;
    getTasksByVvnId(vvnId: string): Promise<Result<IComplementaryTaskDTO[]>>;
    getAllTasks(): Promise<Result<IComplementaryTaskDTO[]>>;
    deleteTask(id: string): Promise<Result<void>>;
}

