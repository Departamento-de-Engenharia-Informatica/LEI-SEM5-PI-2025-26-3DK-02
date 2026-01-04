import "reflect-metadata";
import { expect } from "chai";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

import OperationPlanRepo from "../../../OEM/src/repos/operationPlanRepo";
import OperationPlanService from "../../src/services/operationPlanService";
import operationPlanSchema from "../../src/persistence/schemas/operationPlanSchema";
import IOperationPlanDTO from "../../src/dto/IOperationPlanDTO";

describe(
  "OperationPlan — Testes funcionais multilayer (agregado + serviço + repositório real)",
  () => {

    let mongoServer: MongoMemoryServer;
    let repo: OperationPlanRepo;
    let service: OperationPlanService;

    const baseDTO: IOperationPlanDTO = {
      vvnId: "VVN-123",
      date: "2025-01-01",
      algorithm: "GeneticAlgorithm",
      totalDelay: 0,
      operations: [
        {
          vesselName: "MSC Aurora",
          dock: "DOCK-A",
          startTime: 8,
          endTime: 12,
          cranesUsed: 2
        }
      ]
    };

    before(async () => {
      mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);

      repo = new OperationPlanRepo(operationPlanSchema as any);

      // vveRepo is required by the constructor but not used in these tests
      const fakeVVERepo = {
        findAll: async () => []
      };

      service = new OperationPlanService(
        repo as any,
        fakeVVERepo as any
      );
    });

    after(async () => {
      await mongoose.disconnect();
      await mongoServer.stop();
    });

    afterEach(async () => {
      await operationPlanSchema.deleteMany({});
    });

    // ======================================================
    // CRIAÇÃO
    // ======================================================
    it("deve criar e persistir um OperationPlan válido", async () => {
      const result = await service.createOperationPlan(baseDTO, "planner-1");

      expect(result.isSuccess).to.be.true;

      const created = result.getValue();
      expect(created.vvnId).to.equal("VVN-123");

      const stored = await repo.findByVvnId("VVN-123");
      expect(stored).to.not.be.null;
      expect(stored!.operations).to.have.lengthOf(1);
    });

    it("não deve criar plano sem vvnId", async () => {
      const result = await service.createOperationPlan(
        { ...baseDTO, vvnId: "" },
        "planner-1"
      );

      expect(result.isFailure).to.be.true;
      expect(result.errorValue()).to.include("OperationPlan must reference a VVN");
    });

    // ======================================================
    // ATUALIZAÇÃO
    // ======================================================
    it("deve atualizar algoritmo e registar auditoria", async () => {
      const created = await service.createOperationPlan(baseDTO, "planner-1");
      const planId = created.getValue().domainId!;

      const result = await service.updateOperationPlan(
        planId,
        { algorithm: "Greedy" },
        {
          timestamp: Date.now(),
          updatedBy: "operator-1",
          changeReason: "Algorithm tuning",
          fieldsChanged: ["algorithm"]
        }
      );

      expect(result.isSuccess).to.be.true;
      expect(result.getValue().algorithm).to.equal("Greedy");

      const stored = await repo.findByVvnId("VVN-123");
      expect(stored!.auditLogs.length).to.be.greaterThan(0);
    });

    // ======================================================
    // CONSULTA
    // ======================================================
    it("deve obter planos por data", async () => {
      await service.createOperationPlan(baseDTO, "planner-1");

      const result = await service.getByDate("2025-01-01");
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(1);
    });
});
