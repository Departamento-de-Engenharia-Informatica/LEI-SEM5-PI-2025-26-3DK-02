import { expect } from "chai";
import { OperationPlan } from "../../src/domain/operationPlan";

describe("OperationPlan — Testes funcionais de caixa opaca (SUT = classe)", () => {

  const baseOperationDTO = {
    vesselName: "MSC Aurora",
    dock: "DOCK-A",
    startTime: 8,
    endTime: 12,
    cranesUsed: 2
  };

  const baseDTO: any = {
    vvnId: "VVN-123",
    date: "2025-01-01",
    algorithm: "GeneticAlgorithm",
    totalDelay: 0,
    operations: [baseOperationDTO]
  };

  const createdBy = "planner-1";

  const cloneDTO = () => JSON.parse(JSON.stringify(baseDTO));

  // ======================================================
  // CREATE
  // ======================================================

  it("deve criar um OperationPlan válido com dados corretos", () => {
    const result = OperationPlan.create(cloneDTO(), createdBy);

    expect(result.isSuccess).to.be.true;

    const plan = result.getValue();
    expect(plan.vvnId).to.equal("VVN-123");
    expect(plan.algorithm).to.equal("GeneticAlgorithm");
    expect(plan.totalDelay).to.equal(0);
    expect(plan.operations).to.have.lengthOf(1);
    expect(plan.createdBy).to.equal(createdBy);
  });

  it("deve falhar se vvnId não for fornecido", () => {
    const result = OperationPlan.create(
      { ...cloneDTO(), vvnId: undefined },
      createdBy
    );

    expect(result.isFailure).to.be.true;
  });

  it("deve falhar se date não for fornecida", () => {
    const result = OperationPlan.create(
      { ...cloneDTO(), date: "" },
      createdBy
    );

    expect(result.isFailure).to.be.true;
  });

  it("deve falhar se algorithm não for fornecido", () => {
    const result = OperationPlan.create(
      { ...cloneDTO(), algorithm: "" },
      createdBy
    );

    expect(result.isFailure).to.be.true;
  });

  it("deve falhar se totalDelay for negativo", () => {
    const result = OperationPlan.create(
      { ...cloneDTO(), totalDelay: -1 },
      createdBy
    );

    expect(result.isFailure).to.be.true;
  });

  it("deve falhar se não existirem operações", () => {
    const result = OperationPlan.create(
      { ...cloneDTO(), operations: [] },
      createdBy
    );

    expect(result.isFailure).to.be.true;
  });

  it("deve falhar se existir uma operação inválida", () => {
    const result = OperationPlan.create(
      {
        ...cloneDTO(),
        operations: [
          {
            vesselName: "",
            dock: "DOCK-A",
            startTime: 10,
            endTime: 8 // inválido (exemplo)
          }
        ]
      },
      createdBy
    );

    expect(result.isFailure).to.be.true;
  });

  // ======================================================
  // AUDIT LOGS
  // ======================================================

  it("deve iniciar sem audit logs", () => {
    const plan = OperationPlan.create(cloneDTO(), createdBy).getValue();

    expect(plan.auditLogs).to.have.lengthOf(0);
  });

  it("deve permitir adicionar um audit log", () => {
    const plan = OperationPlan.create(cloneDTO(), createdBy).getValue();

    plan.addAuditLog({
      timestamp: Date.now(),
      updatedBy: "operator-1",
      changeReason: "Manual adjustment",
      fieldsChanged: ["totalDelay"]
    });

    expect(plan.auditLogs).to.have.lengthOf(1);
    expect(plan.auditLogs[0].updatedBy).to.equal("operator-1");
  });

  // ======================================================
  // IMMUTABILITY / CONSISTENCY
  // ======================================================

  it("deve manter operações criadas no plano", () => {
    const plan = OperationPlan.create(cloneDTO(), createdBy).getValue();

    expect(plan.operations[0].dock).to.equal("DOCK-A");
  });

});
