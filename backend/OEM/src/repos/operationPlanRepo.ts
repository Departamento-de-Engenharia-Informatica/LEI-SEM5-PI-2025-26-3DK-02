import { Service, Inject } from "typedi";
import mongoose from "mongoose";
import config from "../../config";

import IOperationPlanRepo from "../services/IRepos/IOperationPlan";
import { OperationPlan } from "../domain/operationPlan";
import { OperationPlanId } from "../domain/operationPlanID";
import { OperationPlanMap } from "../mappers/OperationPlanMap";
import { IOperationPlanPersistence } from "../dataschema/IOperationPlanPersistence";

@Service()
export default class OperationPlanRepo implements IOperationPlanRepo {

  constructor(
    @Inject(config.schemas.operationPlan.name)
    private operationPlanSchema: mongoose.Model<
      IOperationPlanPersistence & mongoose.Document
    >
  ) {}

  public async save(plan: OperationPlan): Promise<OperationPlan> {
    const query = { domainId: plan.operationPlanId.toString() };
    const existing = await this.operationPlanSchema.findOne(query);

    const persistence = OperationPlanMap.toPersistence(plan);

    if (!existing) {
      const created = await this.operationPlanSchema.create(persistence);
      return OperationPlanMap.toDomain(created);
    }

    await this.operationPlanSchema.updateOne(query, persistence);
    return plan;
  }

  public async findById(id: OperationPlanId): Promise<OperationPlan | null> {
    const record = await this.operationPlanSchema.findOne({
      domainId: id.toString()
    });

    return record ? OperationPlanMap.toDomain(record) : null;
  }

  public async findByDate(date: string): Promise<OperationPlan[]> {
    const records = await this.operationPlanSchema.find({ date });
    return records.map(OperationPlanMap.toDomain);
  }

  public async exists(plan: OperationPlan): Promise<boolean> {
    const record = await this.operationPlanSchema.findOne({
      domainId: plan.operationPlanId.toString()
    });
    return !!record;
  }

  public async findAll(): Promise<OperationPlan[]> {
    const records = await this.operationPlanSchema.find();
    return records.map(OperationPlanMap.toDomain);
  }

  public async findByDateRange(
      startDate: string,
      endDate: string
  ): Promise<OperationPlan[]> {

    const records = await this.operationPlanSchema.find({
      date: {
        $gte: startDate,
        $lte: endDate
      }
    });

    return records.map(OperationPlanMap.toDomain);
  }

  public async findByVesselIdentifier(
  vesselIdentifier: string
  ): Promise<OperationPlan[]> {
  
    const query = {
      'operations.vesselName': {
        $regex: vesselIdentifier,
        $options: 'i' // case-insensitive
      }
    };
  
    const plans = await this.operationPlanSchema.find(query);
    return plans.map(OperationPlanMap.toDomain);
  }

  // New: find a plan by the associated VVN id
  public async findByVvnId(vvnId: string): Promise<OperationPlan | null> {
    const record = await this.operationPlanSchema.findOne({ vvnId });
    return record ? OperationPlanMap.toDomain(record) : null;
  }

  // New: remove all plans for a given date (used when overwrite = true)
  public async removeByDate(date: string): Promise<void> {
    await this.operationPlanSchema.deleteMany({ date });
    return;
  }

}
