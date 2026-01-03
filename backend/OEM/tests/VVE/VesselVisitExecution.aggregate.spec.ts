import { VesselVisitExecution } from "../../src/domain/vesselVisitExecution";
import { expect } from "chai";

describe("VesselVisitExecution — Testes funcionais de caixa opaca (SUT = classe)", () => {

    const baseDTO: any = {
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

    let vve: VesselVisitExecution;

    // Cria uma função para clonar o DTO, garantindo que cada teste começa limpo
    const cloneDTO = () => JSON.parse(JSON.stringify(baseDTO));

    // ======================================================
    // CREATE
    // ======================================================

    it("deve criar uma VVE válida com dados corretos", () => {
        const result = VesselVisitExecution.create(cloneDTO());

        expect(result.isSuccess).to.be.true;
        expect(result.getValue().vvnId).to.equal("VVN-123");
        expect(result.getValue().status).to.equal("In Progress");
    });

    it("deve falhar se vvnId não for fornecido", () => {
        const result = VesselVisitExecution.create({
            ...cloneDTO(),
            vvnId: undefined
        });

        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se plannedDockId não for fornecido", () => {
        const result = VesselVisitExecution.create({
            ...cloneDTO(),
            plannedDockId: ""
        });

        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se vesselIdentifier for vazio", () => {
        const result = VesselVisitExecution.create({
            ...cloneDTO(),
            vesselIdentifier: ""
        });

        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se creatorUserId não for fornecido", () => {
        const result = VesselVisitExecution.create({
            ...cloneDTO(),
            creatorUserId: undefined
        });

        expect(result.isFailure).to.be.true;
    });

    // ======================================================
    // UPDATE BERTH & DOCK
    // ======================================================

    beforeEach(() => {
        // Cria uma nova instância antes de cada teste
        vve = VesselVisitExecution.create(cloneDTO()).getValue();
    });

    it("deve atualizar cais real e hora de atracação com sucesso", () => {
        const result = vve.updateBerthAndDock(
            new Date("2025-01-01T10:00:00Z"),
            "DOCK-A",
            "operator-1"
        );

        expect(result.isSuccess).to.be.true;
        expect(vve.actualDockId).to.equal("DOCK-A");
    });

    it("deve registar nota quando o cais real difere do planeado", () => {
        vve.updateBerthAndDock(
            new Date("2025-01-01T10:00:00Z"),
            "DOCK-B",
            "operator-1"
        );

        expect(vve.notes).to.have.lengthOf(1);
        expect(vve.notes[0]).to.contain("Dock mismatch");
    });

    it("deve registar logs de auditoria ao atualizar cais e atracação", () => {
        vve.updateBerthAndDock(
            new Date("2025-01-01T10:00:00Z"),
            "DOCK-B",
            "operator-1"
        );

        expect(vve.auditLogs).to.have.lengthOf(2);
    });

    // ======================================================
    // OPERATIONS — START
    // ======================================================

    it("deve falhar ao iniciar operação inexistente", () => {
        const result = vve.startOperation(
            "operation-1",
            8.5,
            "operator-1"
        );

        expect(result.isFailure).to.be.true;
    });

    // ======================================================
    // OPERATIONS — COMPLETE
    // ======================================================

    it("deve falhar ao completar operação inexistente", () => {
        const result = vve.completeOperation(
            "operation-1",
            12.5,
            "operator-1"
        );

        expect(result.isFailure).to.be.true;
    });

    // ======================================================
    // OPERATIONS — UPDATE
    // ======================================================

    it("deve falhar ao atualizar operação inexistente", () => {
        const result = vve.updateExecutedOperation(
            "operation-1",
            { actualStartTime: 9 },
            "operator-1"
        );

        expect(result.isFailure).to.be.true;
    });

    // ======================================================
    // STATUS
    // ======================================================

    it("deve indicar que não existem operações atrasadas", () => {
        expect(vve.hasDelayedOperations()).to.be.false;
    });

    it("deve retornar atraso total como zero quando não existem operações", () => {
        expect(vve.getTotalDelay()).to.equal(0);
    });

});
