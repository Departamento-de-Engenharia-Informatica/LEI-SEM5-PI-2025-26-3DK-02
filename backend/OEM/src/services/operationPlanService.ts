import { Inject, Service } from "typedi";
import { Result } from "../core/logic/Result";

import IOperationPlanService from "./IServices/IOperationPlanService";
import IOperationPlanDTO from "../dto/IOperationPlanDTO";

import { OperationPlan } from "../domain/operationPlan";
import { OperationPlanMap } from "../mappers/OperationPlanMap";

import IOperationPlanRepo from "../repos/operationPlanRepo";

@Service()
export default class OperationPlanService
  implements IOperationPlanService {

  constructor(
    @Inject('OperationPlanRepo')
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

  const plansDTO = plans.map(plan =>
    OperationPlanMap.toDTO(plan)
  );

  return Result.ok(plansDTO);
}

public async getByDate(
  date: string
): Promise<Result<IOperationPlanDTO[]>> {

  const plans = await this.operationPlanRepo.findByDate(date);

  const plansDTO = plans.map(plan =>
    OperationPlanMap.toDTO(plan)
  );

  return Result.ok(plansDTO);
}


}
