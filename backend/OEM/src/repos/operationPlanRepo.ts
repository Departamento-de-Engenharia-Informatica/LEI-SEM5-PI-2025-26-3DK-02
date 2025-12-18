import { Inject, Service } from "typedi";
import mongoose from "mongoose";

import IOperationPlanRepo from "./../services/IRepos/IOperationPlan";

import { OperationPlan } from "../domain/operationPlan";
import { OperationPlanId } from "../domain/operationPlanId";

import { OperationPlanMap } from "../mappers/OperationPlanMap";
import { IOperationPlanPersistence } from "../dataschema/IOperationPlanPersistence";

@Service()
export default class OperationPlanRepo implements IOperationPlanRepo {

  constructor(
    @Inject("operationPlanSchema")
    private operationPlanSchema: mongoose.Model<
      IOperationPlanPersistence & mongoose.Document
    >
  ) {}

  // =====================================================
  // SAVE
  // =====================================================
  public async save(plan: OperationPlan): Promise<OperationPlan> {
    const query = { domainId: plan.operationPlanId.toString() };

    const existing = await this.operationPlanSchema.findOne(query);

    const persistence = OperationPlanMap.toPersistence(plan);

    if (existing === null) {
      const created = await this.operationPlanSchema.create(persistence);
      return OperationPlanMap.toDomain(created);
    } else {
      await this.operationPlanSchema.updateOne(query, persistence);
      return plan;
    }
  }

  // =====================================================
  // FIND BY ID
  // =====================================================
  public async findById(
    id: OperationPlanId
  ): Promise<OperationPlan | null> {

    const record = await this.operationPlanSchema.findOne({
      domainId: id.toString()
    });

    if (!record) return null;

    return OperationPlanMap.toDomain(record);
  }

  // =====================================================
  // FIND BY DATE
  // =====================================================
  public async findByDate(date: string): Promise<OperationPlan[]> {
    const records = await this.operationPlanSchema.find({ date });

    return records.map(record =>
      OperationPlanMap.toDomain(record)
    );
  }

  // =====================================================
  // EXISTS (Repo base)
  // =====================================================
  public async exists(plan: OperationPlan): Promise<boolean> {
    const id = plan.operationPlanId.toString();

    const record = await this.operationPlanSchema.findOne({
      domainId: id
    });

    return !!record;
  }

  // =====================================================
// FIND ALL
// =====================================================
  public async findAll(): Promise<OperationPlan[]> {
    const records = await this.operationPlanSchema.find();
  
    return records.map(record =>
      OperationPlanMap.toDomain(record)
    );
  }

  
}
