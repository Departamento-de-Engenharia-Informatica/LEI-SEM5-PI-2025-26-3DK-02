import { Service, Inject } from "typedi";
import config from "../../config";

import { Result } from "../core/logic/Result";
import IOperationPlanService from "./IServices/IOperationPlanService";
import IOperationPlanDTO from "../dto/IOperationPlanDTO";

import { OperationPlan } from "../domain/operationPlan";
import { OperationPlanMap } from "../mappers/OperationPlanMap";

import IOperationPlanRepo from "../services/IRepos/IOperationPlan";

@Service()
export default class OperationPlanService
  implements IOperationPlanService {

  constructor(
    @Inject(config.repos.operationPlan.name)
    private operationPlanRepo: IOperationPlanRepo
  ) {}

  public async createOperationPlan(
    dto: IOperationPlanDTO,
    createdBy: string
  ): Promise<Result<IOperationPlanDTO>> {

    const planOrError = OperationPlan.create(dto, createdBy);

    if (planOrError.isFailure) {
      return Result.fail(planOrError.errorValue());
    }

    const plan = planOrError.getValue();
    await this.operationPlanRepo.save(plan);

    const planDTO = OperationPlanMap.toDTO(plan);
    return Result.ok(planDTO);
  }

  public async getAll(): Promise<Result<IOperationPlanDTO[]>> {
    const plans = await this.operationPlanRepo.findAll();
    return Result.ok(plans.map(OperationPlanMap.toDTO));
  }

  public async getByDate(
    date: string
  ): Promise<Result<IOperationPlanDTO[]>> {
    const plans = await this.operationPlanRepo.findByDate(date);
    return Result.ok(plans.map(OperationPlanMap.toDTO));
  }
}
