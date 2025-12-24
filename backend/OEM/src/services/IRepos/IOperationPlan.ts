import { Repo } from "../../core/infra/Repo";
import { OperationPlan } from "../../domain/operationPlan";
import { OperationPlanId } from "../../domain/operationPlanID";

export default interface IOperationPlanRepo extends Repo<OperationPlan> {
  save(plan: OperationPlan): Promise<OperationPlan>;
  findById(id: OperationPlanId): Promise<OperationPlan | null>;
  findByDate(date: string): Promise<OperationPlan[]>;
  findAll(): Promise<OperationPlan[]>;
  findByDateRange(startDate: string, endDate: string): Promise<OperationPlan[]>;
  
  
}
/*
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

  public async findAll(): Promise<OperationPlan[]> {
    const records = await this.operationPlanSchema.find();
    return records.map(OperationPlanMap.toDomain);
  }

  // ---------------------------
  // NOVO MÉTODO: findByDateRange
  // ---------------------------
  public async findByDateRange(startDate: string, endDate: string): Promise<OperationPlan[]> {
    const records = await this.operationPlanSchema.find({
      date: {
        $gte: startDate,
        $lte: endDate
      }
    });
    return records.map(OperationPlanMap.toDomain);
  }
}

*/
