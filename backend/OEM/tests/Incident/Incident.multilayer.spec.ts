// tests/Incident/Incident.multilayer.full.spec.ts
import "reflect-metadata";
import { expect } from "chai";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

import IncidentRepo from "../../src/repos/IncidentRepo";
import IncidentService from "../../src/services/IncidentService";
import { Incident } from "../../src/domain/incident";
import config from "../../config";
import incidentSchema from "../../src/persistence/schemas/IncidentSchema";
import IIncidentDTO from "../../src/dto/IIncidentDTO";

describe("Incident — Testes funcionais multilayer (agregado + serviço + repositório real)", () => {
    let mongoServer: MongoMemoryServer;
    let repo: IncidentRepo;
    let service: IncidentService;

    const baseDTO: IIncidentDTO = {
        incidentTypeId: "TYPE-1",
        description: "Test incident",
        severity: "minor",
        status: "active",
        startTime: new Date().toISOString(),
        responsibleUserId: "user-1",
        affectedVVEIds: []
    };

    before(async () => {
        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();
        await mongoose.connect(uri);

        repo = new IncidentRepo(incidentSchema as any);
        service = new IncidentService(repo as any);
    });

    after(async () => {
        await mongoose.disconnect();
        await mongoServer.stop();
    });

    afterEach(async () => {
        await incidentSchema.deleteMany({});
    });

    // ======================================================
    // CRIAÇÃO DE INCIDENTES
    // ======================================================
    it("deve criar um incidente válido e persistir no repositório", async () => {
        const result = await service.createIncident(baseDTO);
        expect(result.isSuccess).to.be.true;

        const incident = result.getValue();
        expect(incident.description).to.equal(baseDTO.description);
        const stored = await repo.findByDomainId(incident.domainId!);
        expect(stored).to.not.be.null;
    });

    it("não deve criar incidente sem tipo", async () => {
        const result = await service.createIncident({ ...baseDTO, incidentTypeId: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Incident Type is required");
    });

    it("não deve criar incidente sem descrição", async () => {
        const result = await service.createIncident({ ...baseDTO, description: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Description is required");
    });

    it("não deve criar incidente sem responsável", async () => {
        const result = await service.createIncident({ ...baseDTO, responsibleUserId: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Responsible user");
    });

    // ======================================================
    // RESOLUÇÃO DE INCIDENTES
    // ======================================================
    it("deve resolver incidente e calcular duração", async () => {
        const created = await service.createIncident(baseDTO);
        const incidentId = created.getValue().domainId!;
        const endTime = new Date(new Date().getTime() + 45 * 60000); 

        const result = await service.resolveIncident(incidentId, endTime);
        expect(result.isSuccess).to.be.true;

        const resolved = result.getValue();
        expect(resolved.status).to.equal("resolved");
        expect(resolved.durationMinutes).to.be.closeTo(45, 1);
    });

    it("não deve resolver com endTime antes do startTime", async () => {
        const created = await service.createIncident(baseDTO);
        const incidentId = created.getValue().domainId!;
        const endTime = new Date(new Date(baseDTO.startTime).getTime() - 60000);

        const result = await service.resolveIncident(incidentId, endTime);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("End time cannot be before start time");
    });

    // ======================================================
    // ASSOCIAÇÃO E DESASSOCIAÇÃO DE VVEs
    // ======================================================
    it("deve associar múltiplos VVEs a um incidente", async () => {
        const created = await service.createIncident(baseDTO);
        const incidentId = created.getValue().domainId!;

        const updated = await service.updateIncident({
            ...baseDTO,
            domainId: incidentId,
            affectedVVEIds: ["VVE-1", "VVE-2", "VVE-3"]
        });

        expect(updated.isSuccess).to.be.true;
        expect(updated.getValue().affectedVVEIds).to.include.members(["VVE-1", "VVE-2", "VVE-3"]);
    });

    it("deve remover VVE de um incidente", async () => {
        const created = await service.createIncident({
            ...baseDTO,
            affectedVVEIds: ["VVE-1", "VVE-2"]
        });
        const incidentId = created.getValue().domainId!;

        const result = await service.removeVVEFromIncident(incidentId, "VVE-1");
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().affectedVVEIds).to.not.include("VVE-1");
        expect(result.getValue().affectedVVEIds).to.include("VVE-2");
    });

    // ======================================================
    // FILTROS E LISTAGEM
    // ======================================================
    it("deve listar incidentes filtrados por severidade e status", async () => {
        await service.createIncident(baseDTO);
        await service.createIncident({ ...baseDTO, severity: "major", description: "Major incident" });
        await service.createIncident({ ...baseDTO, severity: "critical", description: "Critical incident", status: "resolved" });

        const result = await service.getIncidents({ severity: "major", status: "active" });
        expect(result.isSuccess).to.be.true;
        const incidents = result.getValue();
        expect(incidents).to.have.lengthOf(1);
        expect(incidents[0].description).to.equal("Major incident");
    });

    it("deve listar incidentes ativos e resolvidos corretamente", async () => {
        await service.createIncident(baseDTO);
        await service.createIncident({ ...baseDTO, status: "resolved", description: "Resolved incident" });

        const active = await service.getIncidents({ status: "active" });
        const resolved = await service.getIncidents({ status: "resolved" });

        expect(active.getValue()).to.have.lengthOf(1);
        expect(resolved.getValue()).to.have.lengthOf(1);
        expect(resolved.getValue()[0].description).to.equal("Resolved incident");
    });

    it("deve listar incidentes filtrando por VVE específico", async () => {
        await service.createIncident({ ...baseDTO, affectedVVEIds: ["VVE-1"] });
        await service.createIncident({ ...baseDTO, affectedVVEIds: ["VVE-2"] });

        const result = await service.getIncidents({ vveId: "VVE-1" });
        expect(result.isSuccess).to.be.true;
        expect(result.getValue()).to.have.lengthOf(1);
        expect(result.getValue()[0].affectedVVEIds).to.include("VVE-1");
    });

    it("deve listar incidentes filtrando por intervalo de datas", async () => {
        const now = new Date();
        const yesterday = new Date(now.getTime() - 24 * 60 * 60000).toISOString();
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60000).toISOString();

        await service.createIncident({ ...baseDTO, startTime: yesterday });
        await service.createIncident({ ...baseDTO, startTime: tomorrow });

        const result = await service.getIncidents({ startDate: now.toISOString() });
        expect(result.getValue()).to.have.lengthOf(1); 
    });
});
