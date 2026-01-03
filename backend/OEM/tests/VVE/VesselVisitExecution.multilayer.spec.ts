import { VesselVisitExecution } from "../../src/domain/vesselVisitExecution";
import { expect } from "chai";
import IVVEDTO from "../../src/dto/IVesselVisitExecutionDTO";

// Mock simples de repositório (para testar integração com camadas superiores)
class MockVVERepository {
    saveCalled = false;
    savedEntity: any = null;

    async save(vve: VesselVisitExecution) {
        this.saveCalled = true;
        this.savedEntity = vve;
        return vve;
    }
}

describe("VesselVisitExecution — Testes funcionais de caixa opaca (SUT = agregado)", () => {
    let vve: VesselVisitExecution;
    let repository: MockVVERepository;

    const baseDTO: IVVEDTO = {
        vvnId: "VVN-123",
        vesselIdentifier: "MSC Aurora",
        actualArrivalTime: new Date("2025-01-01T08:00:00Z").toISOString(),
        creatorUserId: "planner-1",
        plannedDockId: "DOCK-A",
        executedOperations: [],
        auditLogs: [],
        notes: [],
        status: "In Progress"
    };

    // Cria uma instância nova antes de cada teste
    beforeEach(() => {
        vve = VesselVisitExecution.create(JSON.parse(JSON.stringify(baseDTO))).getValue();
        repository = new MockVVERepository();
    });

    // ======================================================
    // CREATE
    // ======================================================
    it("deve criar uma VVE válida com dados corretos", () => {
        expect(vve.vvnId).to.equal("VVN-123");
        expect(vve.status).to.equal("In Progress");
    });

    it("deve falhar se vvnId não for fornecido", () => {
        const result = VesselVisitExecution.create({ ...baseDTO, vvnId: undefined });
        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se plannedDockId não for fornecido", () => {
        const result = VesselVisitExecution.create({ ...baseDTO, plannedDockId: "" });
        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se vesselIdentifier for vazio", () => {
        const result = VesselVisitExecution.create({ ...baseDTO, vesselIdentifier: "" });
        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se creatorUserId não for fornecido", () => {
        const result = VesselVisitExecution.create({ ...baseDTO, creatorUserId: undefined });
        expect(result.isFailure).to.be.true;
    });

    // ======================================================
    // UPDATE BERTH & DOCK
    // ======================================================
    it("deve atualizar cais real e registrar logs", async () => {
        const result = vve.updateBerthAndDock(
            new Date("2025-01-01T10:00:00Z"),
            "DOCK-B",
            "operator-1"
        );

        expect(result.isSuccess).to.be.true;
        expect(vve.actualDockId).to.equal("DOCK-B");

        // Simula salvar no repositório
        await repository.save(vve);
        expect(repository.saveCalled).to.be.true;
        expect(repository.savedEntity.actualDockId).to.equal("DOCK-B");
        expect(vve.notes.length).to.be.greaterThanOrEqual(0);
        expect(vve.auditLogs.length).to.be.greaterThanOrEqual(1);
    });

    // ======================================================
    // STATUS GLOBAL
    // ======================================================
    it("deve indicar que não existem operações atrasadas quando não há operações", () => {
        expect(vve.hasDelayedOperations()).to.be.false;
        expect(vve.getTotalDelay()).to.equal(0);
    });
});
