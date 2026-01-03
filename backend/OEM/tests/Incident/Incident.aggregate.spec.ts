import { expect } from "chai";
import { Incident } from "../../src/domain/incident";

describe("Incident — Testes funcionais de caixa opaca (SUT = classe)", () => {

    const baseProps = {
        incidentTypeId: "IT-001",
        description: "Port crane malfunction",
        severity: "major" as 'minor' | 'major' | 'critical',
        status: "active" as 'active' | 'resolved',
        startTime: new Date("2026-01-03T08:00:00Z"),
        responsibleUserId: "user-1",
        affectedVVEIds: [] as string[]
    };

    // ======================================================
    // CREATE
    // ======================================================
    it("deve criar um incidente válido", () => {
        const result = Incident.create(baseProps);
        expect(result.isSuccess).to.be.true;

        const incident = result.getValue();
        expect(incident.description).to.equal(baseProps.description);
        expect(incident.status).to.equal("active");
        expect(incident.affectedVVEIds).to.have.length(0);
    });

    it("deve atribuir status 'active' por default se não fornecido", () => {
        const { status, ...propsWithoutStatus } = baseProps;
        const result = Incident.create(propsWithoutStatus as any);
        expect(result.isSuccess).to.be.true;

        const incident = result.getValue();
        expect(incident.status).to.equal("active");
    });

    it("deve falhar se description estiver vazio", () => {
        const result = Incident.create({ ...baseProps, description: "" });
        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se incidentTypeId não for fornecido", () => {
        const result = Incident.create({ ...baseProps, incidentTypeId: "" });
        expect(result.isFailure).to.be.true;
    });

    it("deve falhar se responsibleUserId não for fornecido", () => {
        const result = Incident.create({ ...baseProps, responsibleUserId: "" });
        expect(result.isFailure).to.be.true;
    });

    // ======================================================
    // RESOLVE INCIDENT
    // ======================================================
    it("deve resolver incidente e calcular duração em minutos", () => {
        const incident = Incident.create(baseProps).getValue();
        const endTime = new Date("2026-01-03T09:30:00Z");

        const result = incident.resolve(endTime);
        expect(result.isSuccess).to.be.true;
        expect(incident.status).to.equal("resolved");
        expect(incident.durationMinutes).to.equal(90);
        expect(incident.endTime?.toISOString()).to.equal(endTime.toISOString());
    });

    it("não deve permitir endTime anterior ao startTime", () => {
        const incident = Incident.create(baseProps).getValue();
        const endTime = new Date("2026-01-03T07:00:00Z");

        const result = incident.resolve(endTime);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.equal("End time cannot be before start time");
    });

    it("não deve permitir resolver incidente duas vezes com datas diferentes", () => {
        const incident = Incident.create(baseProps).getValue();
        const endTime1 = new Date("2026-01-03T09:00:00Z");
        const endTime2 = new Date("2026-01-03T10:00:00Z");

        incident.resolve(endTime1);
        const result2 = incident.resolve(endTime2);

        expect(result2.isSuccess).to.be.true;
        expect(incident.durationMinutes).to.equal(120); 
    });

    // ======================================================
    // ASSOCIATE / DETACH VVEs
    // ======================================================
    it("deve associar VVEs sem duplicados", () => {
        const incident = Incident.create(baseProps).getValue();
        incident.associateVVEs(["VVE-1", "VVE-2"]);
        incident.associateVVEs(["VVE-2", "VVE-3"]);

        expect(incident.affectedVVEIds).to.have.members(["VVE-1", "VVE-2", "VVE-3"]);
        expect(incident.affectedVVEIds).to.have.length(3);
    });

    it("deve remover associação de uma VVE", () => {
        const incident = Incident.create({ ...baseProps, affectedVVEIds: ["VVE-1", "VVE-2"] }).getValue();
        incident.detachVVE("VVE-1");

        expect(incident.affectedVVEIds).to.have.members(["VVE-2"]);
        expect(incident.affectedVVEIds).to.have.length(1);
    });

    it("remover VVE inexistente não altera lista", () => {
        const incident = Incident.create({ ...baseProps, affectedVVEIds: ["VVE-1"] }).getValue();
        incident.detachVVE("VVE-999");

        expect(incident.affectedVVEIds).to.have.members(["VVE-1"]);
        expect(incident.affectedVVEIds).to.have.length(1);
    });

    it("associar VVEs vazios não altera lista", () => {
        const incident = Incident.create({ ...baseProps, affectedVVEIds: ["VVE-1"] }).getValue();
        incident.associateVVEs([]);
        expect(incident.affectedVVEIds).to.have.members(["VVE-1"]);
    });

    // ======================================================
    // GETTERS
    // ======================================================
    it("getters devem retornar valores corretos", () => {
        const incident = Incident.create(baseProps).getValue();
        expect(incident.incidentTypeId).to.equal(baseProps.incidentTypeId);
        expect(incident.description).to.equal(baseProps.description);
        expect(incident.severity).to.equal(baseProps.severity);
        expect(incident.status).to.equal(baseProps.status);
        expect(incident.startTime.toISOString()).to.equal(baseProps.startTime.toISOString());
        expect(incident.responsibleUserId).to.equal(baseProps.responsibleUserId);
        expect(incident.affectedVVEIds).to.deep.equal([]);
        expect(incident.id).to.exist;
        expect(incident.incidentId).to.exist;
    });
});
