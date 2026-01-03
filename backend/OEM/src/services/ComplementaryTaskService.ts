import { Service, Inject } from 'typedi';
import config from '../../config';
import IComplementaryTaskService from './IServices/IComplementaryTaskService';
import IComplementaryTaskDTO from '../dto/IComplementaryTaskDTO';
import { Result } from '../core/logic/Result';
import IComplementaryTaskRepo from './IRepos/IComplementaryTaskRepo';
import { ComplementaryTaskMap } from '../mappers/ComplementaryTaskMap';

@Service()
export default class ComplementaryTaskService implements IComplementaryTaskService {
    constructor(
        @Inject(config.repos.complementaryTask.name) private taskRepo: IComplementaryTaskRepo
    ) {}

    public async createTask(dto: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>> {
        try {
            const taskOrError = (await import('../domain/complementaryTask')).ComplementaryTask.create(dto as IComplementaryTaskDTO);
            if (taskOrError.isFailure) return Result.fail<IComplementaryTaskDTO>(taskOrError.errorValue());
            const task = taskOrError.getValue();
            await this.taskRepo.save(task);
            return Result.ok<IComplementaryTaskDTO>(ComplementaryTaskMap.toDTO(task));
        } catch (error: any) {
            return Result.fail<IComplementaryTaskDTO>(error.message);
        }
    }

    public async updateTask(dto: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>> {
        try {
            if (!dto.id) return Result.fail<IComplementaryTaskDTO>('Task id is required');
            const existing = await this.taskRepo.findByDomainId(dto.id);
            if (!existing) return Result.fail<IComplementaryTaskDTO>('Task not found');

            // apply updates via domain method
            existing.updateFromDTO(dto);

            await this.taskRepo.save(existing);
            return Result.ok<IComplementaryTaskDTO>(ComplementaryTaskMap.toDTO(existing));
        } catch (error: any) {
            return Result.fail<IComplementaryTaskDTO>(error.message);
        }
    }

    public async getTaskById(id: string): Promise<Result<IComplementaryTaskDTO>> {
        try {
            const task = await this.taskRepo.findByDomainId(id);
            if (!task) return Result.fail<IComplementaryTaskDTO>('Task not found');
            return Result.ok<IComplementaryTaskDTO>(ComplementaryTaskMap.toDTO(task));
        } catch (error: any) {
            return Result.fail<IComplementaryTaskDTO>(error.message);
        }
    }

    public async getTasksByVvnId(vvnId: string): Promise<Result<IComplementaryTaskDTO[]>> {
        try {
            const tasks = await this.taskRepo.findByVesselVisitId(vvnId);
            const dtos = tasks.map(t => ComplementaryTaskMap.toDTO(t));
            return Result.ok<IComplementaryTaskDTO[]>(dtos);
        } catch (error: any) {
            return Result.fail<IComplementaryTaskDTO[]>(error.message);
        }
    }

    public async getAllTasks(): Promise<Result<IComplementaryTaskDTO[]>> {
        try {
            const tasks = await this.taskRepo.findAll();
            const dtos = tasks.map(t => ComplementaryTaskMap.toDTO(t));
            return Result.ok<IComplementaryTaskDTO[]>(dtos);
        } catch (error: any) {
            return Result.fail<IComplementaryTaskDTO[]>(error.message);
        }
    }

    public async deleteTask(id: string): Promise<Result<void>> {
        try {
            await this.taskRepo.deleteByDomainId(id);
            return Result.ok<void>();
        } catch (error: any) {
            return Result.fail<void>(error.message);
        }
    }
}
