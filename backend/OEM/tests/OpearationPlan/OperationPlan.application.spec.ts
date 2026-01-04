import "reflect-metadata";
import { expect } from "chai";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

import OperationPlanService from "../../src/services/operationPlanService";
import OperationPlanRepo from "../../src/repos/operationPlanRepo";
import VesselVisitExecutionRepo from "../../src/repos/VesselVisitExecutionRepo";

import operationPlanSchema from "../../src/persistence/schemas/operationPlanSchema";
import vesselVisitExecutionSchema from "../../src/persistence/schemas/VesselVisitExecutionSchema";

describe("3.3 — OperationPlan | SUT = aplicação (regeneração de planos)", () => {

  let mongoServer: MongoMemoryServer;
  let service: OperationPlanService;

  before(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    const planRepo = new OperationPlanRepo(operationPlanSchema as any);
    const vveRepo = new VesselVisitExecutionRepo(vesselVisitExecutionSchema as any);

    service = new OperationPlanService(
      planRepo as any,
      vveRepo as any
    );
  });

  after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  afterEach(async () => {
    await operationPlanSchema.deleteMany({});
    await vesselVisitExecutionSchema.deleteMany({});
  });

  it("deve regenerar planos para uma data a partir dos VVEs existentes", async () => {
    // ======================================================
    // ARRANGE — criar VVE válida (respeitando invariantes)
    // ======================================================
    await vesselVisitExecutionSchema.create({
      domainId: "VVE-1",
      vvnId: "VVN-1",
      vesselIdentifier: "MSC Aurora",
      plannedDockId: "DOCK-A",
      actualArrivalTime: new Date("2025-01-01T06:00:00Z"),
      creatorUserId: "system",
      executedOperations: [],
      auditLogs: [],
      notes: [],
      status: "In Progress"
    });

    // ======================================================
    // ACT — executar caso de uso da aplicação
    // ======================================================
    const result = await service.regenerateForDate(
      "2025-01-01",
      "SimpleAlgorithm",
      "system",
      true
    );

    // ======================================================
    // ASSERT — validar resultado de negócio
    // ======================================================
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().created).to.have.lengthOf(1);
    expect(result.getValue().created[0].vvnId).to.equal("VVN-1");
  });

});
