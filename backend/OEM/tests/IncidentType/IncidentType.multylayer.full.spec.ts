// tests/IncidentType/IncidentType.multilayer.full.spec.ts
import "reflect-metadata";
import { expect } from "chai";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

import IncidentTypeRepo from "../../src/repos/IncidentTypeRepo";
import IncidentTypeService from "../../src/services/IncidentTypeService";
import { IncidentType } from "../../src/domain/incidentType";
import config from "../../config";
import incidentTypeSchema from "../../src/persistence/schemas/IncidentTypeSchema";
import IIncidentTypeDTO from "../../src/dto/IIncidentTypeDTO";

describe("IncidentType — Testes funcionais multilayer (agregado + serviço + repositório real)", () => {
    let mongoServer: MongoMemoryServer;
    let repo: IncidentTypeRepo;
    let service: IncidentTypeService;

    const baseDTO: IIncidentTypeDTO = {
        code: "T-INC001",
        name: "Equipment Failure",
        description: "Failure in port equipment",
        severity: "Major",
        isActive: true
    };

    const createdBy = "admin-user-1";

    before(async function() {
        this.timeout(10000); // Aumentar timeout para setup

        mongoServer = await MongoMemoryServer.create();
        const uri = mongoServer.getUri();

        mongoose.set('strictQuery', false); // Suprimir warning
        await mongoose.connect(uri);

        repo = new IncidentTypeRepo(incidentTypeSchema as any);
        service = new IncidentTypeService(repo as any);
    });

    after(async function() {
        this.timeout(10000); // Aumentar timeout para cleanup

        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }

        if (mongoServer) {
            await mongoServer.stop();
        }
    });

    afterEach(async function() {
        this.timeout(5000); // Timeout para limpeza
        await incidentTypeSchema.deleteMany({});
    });

    // ======================================================
    // CRIAÇÃO DE TIPOS DE INCIDENTE
    // ======================================================
    it("deve criar um tipo de incidente válido e persistir no repositório", async () => {
        const result = await service.createIncidentType(baseDTO, createdBy);
        expect(result.isSuccess).to.be.true;

        const dto = result.getValue();
        expect(dto.name).to.equal(baseDTO.name);
        expect(dto.code).to.equal(baseDTO.code);
        expect(dto.severity).to.equal(baseDTO.severity);
        expect(dto.domainId).to.exist;

        // Verificar persistência
        const stored = await incidentTypeSchema.findOne({ code: baseDTO.code });
        expect(stored).to.not.be.null;
        expect(stored!.name).to.equal(baseDTO.name);
    });

    it("deve criar tipo como ativo por default", async () => {
        const { isActive, ...dtoWithoutActive } = baseDTO;
        const result = await service.createIncidentType(dtoWithoutActive as any, createdBy);

        expect(result.isSuccess).to.be.true;
        expect(result.getValue().isActive).to.be.true;
    });

    it("não deve criar tipo sem código", async () => {
        const result = await service.createIncidentType({ ...baseDTO, code: "" }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Code is required");
    });

    it("não deve criar tipo com código em formato inválido", async () => {
        const invalidCodes = ["INC001", "T-INC01", "T-INCABC", "TINC001"];

        for (const code of invalidCodes) {
            const result = await service.createIncidentType({ ...baseDTO, code }, createdBy);
            expect(result.isFailure).to.be.true;
            expect(result.errorValue()).to.include("Code must follow format T-INCxxx");
        }
    });

    it("não deve criar tipo com código duplicado", async () => {
        await service.createIncidentType(baseDTO, createdBy);
        const result = await service.createIncidentType(baseDTO, createdBy);

        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("already exists");
    });

    it("não deve criar tipo sem nome", async () => {
        const result = await service.createIncidentType({ ...baseDTO, name: "" }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Name is required");
    });

    it("não deve criar tipo sem descrição", async () => {
        const result = await service.createIncidentType({ ...baseDTO, description: "" }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Description is required");
    });

    it("não deve criar tipo com severidade inválida", async () => {
        const result = await service.createIncidentType({ ...baseDTO, severity: "Invalid" as any }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Severity must be Minor, Major, or Critical");
    });

    it("deve criar todas as severidades válidas", async () => {
        const severities: Array<"Minor" | "Major" | "Critical"> = ["Minor", "Major", "Critical"];

        for (let i = 0; i < severities.length; i++) {
            const result = await service.createIncidentType({
                ...baseDTO,
                code: `T-INC00${i + 1}`,
                severity: severities[i]
            }, createdBy);

            expect(result.isSuccess).to.be.true;
            expect(result.getValue().severity).to.equal(severities[i]);
        }
    });

    // ======================================================
    // HIERARQUIA - PARENT/CHILD
    // ======================================================
    it("deve criar tipo com parentTypeId válido", async () => {
        const parentResult = await service.createIncidentType(baseDTO, createdBy);
        const parentId = parentResult.getValue().domainId!;

        const childDTO: IIncidentTypeDTO = {
            code: "T-INC002",
            name: "Specific Equipment Failure",
            description: "Crane arm malfunction",
            severity: "Major",
            parentTypeId: parentId,
            isActive: true
        };

        const result = await service.createIncidentType(childDTO, createdBy);
        expect(result.isSuccess).to.be.true;

        const child = result.getValue();
        expect(child.parentTypeId).to.equal(parentId);
    });

    it("não deve criar tipo com parentTypeId inexistente", async () => {
        const childDTO: IIncidentTypeDTO = {
            ...baseDTO,
            code: "T-INC002",
            parentTypeId: "non-existent-id-12345"
        };

        const result = await service.createIncidentType(childDTO, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Parent incident type not found");
    });

    it("não deve criar tipo filho de parent inativo", async () => {
        const parentResult = await service.createIncidentType({ ...baseDTO, isActive: false }, createdBy);
        const parentId = parentResult.getValue().domainId!;

        const childDTO: IIncidentTypeDTO = {
            code: "T-INC002",
            name: "Child Type",
            description: "Child description",
            severity: "Major",
            parentTypeId: parentId,
            isActive: true
        };

        const result = await service.createIncidentType(childDTO, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Cannot create child of inactive parent type");
    });

    it("deve retornar tipos filhos de um parent específico", async () => {
        const parent = await service.createIncidentType(baseDTO, createdBy);
        const parentId = parent.getValue().domainId!;

        await service.createIncidentType({
            code: "T-INC002",
            name: "Child 1",
            description: "Child 1 description",
            severity: "Major",
            parentTypeId: parentId,
            isActive: true
        }, createdBy);

        await service.createIncidentType({
            code: "T-INC003",
            name: "Child 2",
            description: "Child 2 description",
            severity: "Minor",
            parentTypeId: parentId,
            isActive: true
        }, createdBy);

        const result = await service.getIncidentTypesByParent(parentId);
        expect(result.isSuccess).to.be.true;

        const children = result.getValue();
        expect(children).to.have.lengthOf(2);
        expect(children[0].parentTypeId).to.equal(parentId);
        expect(children[1].parentTypeId).to.equal(parentId);
    });

    it("deve retornar array vazio para parent sem filhos", async () => {
        const parent = await service.createIncidentType(baseDTO, createdBy);
        const parentId = parent.getValue().domainId!;

        const result = await service.getIncidentTypesByParent(parentId);
        expect(result.isSuccess).to.be.true;
        expect(result.getValue()).to.have.lengthOf(0);
    });

    // ======================================================
    // TIPOS ROOT
    // ======================================================
   

    it("deve retornar array vazio se não houver tipos root", async () => {
        const result = await service.getRootIncidentTypes();
        expect(result.isSuccess).to.be.true;
        expect(result.getValue()).to.have.lengthOf(0);
    });

    // ======================================================
    // HIERARQUIA COMPLETA
    // ======================================================
    it("deve construir hierarquia completa com múltiplos níveis", async () => {
        // Root
        const root = await service.createIncidentType(baseDTO, createdBy);
        const rootId = root.getValue().domainId!;

        // Child level 1
        const child1 = await service.createIncidentType({
            code: "T-INC002",
            name: "Child Level 1",
            description: "First level child",
            severity: "Major",
            parentTypeId: rootId,
            isActive: true
        }, createdBy);
        const child1Id = child1.getValue().domainId!;

        // Child level 2 (grandchild)
        await service.createIncidentType({
            code: "T-INC003",
            name: "Child Level 2",
            description: "Second level child",
            severity: "Minor",
            parentTypeId: child1Id,
            isActive: true
        }, createdBy);

        const result = await service.getHierarchy();
        expect(result.isSuccess).to.be.true;

        const hierarchy = result.getValue();
        expect(hierarchy).to.be.an('array');
        expect(hierarchy).to.have.lengthOf(1); // Um root
        expect(hierarchy[0].code).to.equal("T-INC001");
        expect(hierarchy[0].children).to.have.lengthOf(1);
        expect(hierarchy[0].children[0].code).to.equal("T-INC002");
        expect(hierarchy[0].children[0].children).to.have.lengthOf(1);
        expect(hierarchy[0].children[0].children[0].code).to.equal("T-INC003");
    });

    it("deve retornar hierarquia vazia se não houver tipos", async () => {
        const result = await service.getHierarchy();
        expect(result.isSuccess).to.be.true;
        expect(result.getValue()).to.have.lengthOf(0);
    });

    it("deve construir hierarquia com múltiplos roots e suas árvores", async () => {
        // Root 1
        const root1 = await service.createIncidentType(baseDTO, createdBy);
        await service.createIncidentType({
            code: "T-INC002",
            name: "Child of Root 1",
            description: "Child",
            severity: "Major",
            parentTypeId: root1.getValue().domainId!,
            isActive: true
        }, createdBy);

        // Root 2
        const root2 = await service.createIncidentType({
            code: "T-INC003",
            name: "Root 2",
            description: "Second root",
            severity: "Critical",
            isActive: true
        }, createdBy);
        await service.createIncidentType({
            code: "T-INC004",
            name: "Child of Root 2",
            description: "Child",
            severity: "Minor",
            parentTypeId: root2.getValue().domainId!,
            isActive: true
        }, createdBy);

        const result = await service.getHierarchy();
        expect(result.isSuccess).to.be.true;

        const hierarchy = result.getValue();
        expect(hierarchy).to.have.lengthOf(2); // Dois roots
        expect(hierarchy[0].children).to.have.lengthOf(1);
        expect(hierarchy[1].children).to.have.lengthOf(1);
    });

    // ======================================================
    // ATUALIZAÇÃO DE TIPOS
    // ======================================================
    it("deve atualizar nome de tipo existente", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.updateIncidentType(typeId, { name: "Updated Equipment Failure" });
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().name).to.equal("Updated Equipment Failure");

        // Verificar persistência
        const stored = await incidentTypeSchema.findOne({ domainId: typeId });
        expect(stored!.name).to.equal("Updated Equipment Failure");
    });

    it("deve atualizar descrição do tipo", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.updateIncidentType(typeId, {
            description: "Updated description for equipment failures"
        });

        expect(result.isSuccess).to.be.true;
        expect(result.getValue().description).to.equal("Updated description for equipment failures");
    });

    it("deve atualizar severidade do tipo", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.updateIncidentType(typeId, { severity: "Critical" });
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().severity).to.equal("Critical");
    });

    it("deve atualizar múltiplos campos simultaneamente", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.updateIncidentType(typeId, {
            name: "New Name",
            description: "New Description",
            severity: "Minor",
            isActive: false
        });

        expect(result.isSuccess).to.be.true;
        const updated = result.getValue();
        expect(updated.name).to.equal("New Name");
        expect(updated.description).to.equal("New Description");
        expect(updated.severity).to.equal("Minor");
        expect(updated.isActive).to.be.false;
    });

    it("não deve atualizar tipo inexistente", async () => {
        const result = await service.updateIncidentType("non-existent-id-12345", { name: "New Name" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Incident type not found");
    });

    it("não deve atualizar nome para vazio", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.updateIncidentType(typeId, { name: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Name cannot be empty");
    });

    it("deve manter campos não especificados inalterados no update", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;
        const originalName = created.getValue().name;
        const originalSeverity = created.getValue().severity;

        await service.updateIncidentType(typeId, { description: "New description only" });

        const updated = await service.getIncidentTypeById(typeId);
        expect(updated.getValue().name).to.equal(originalName);
        expect(updated.getValue().severity).to.equal(originalSeverity);
        expect(updated.getValue().description).to.equal("New description only");
    });

    // ======================================================
    // BUSCA E LISTAGEM
    // ======================================================
    it("deve buscar tipo por ID", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.getIncidentTypeById(typeId);
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().domainId).to.equal(typeId);
        expect(result.getValue().code).to.equal(baseDTO.code);
    });

    it("deve retornar erro ao buscar ID inexistente", async () => {
        const result = await service.getIncidentTypeById("non-existent-id-12345");
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Incident type not found");
    });

    it("deve listar todos os tipos de incidente ativos", async () => {
        await service.createIncidentType(baseDTO, createdBy);
        await service.createIncidentType({
            ...baseDTO,
            code: "T-INC002",
            name: "Type 2"
        }, createdBy);
        await service.createIncidentType({
            ...baseDTO,
            code: "T-INC003",
            name: "Type 3",
            isActive: false
        }, createdBy);

        const result = await service.getAllIncidentTypes();
        expect(result.isSuccess).to.be.true;
        expect(result.getValue()).to.have.lengthOf(2); // Apenas ativos
    });

    it("deve retornar array vazio se não houver tipos", async () => {
        const result = await service.getAllIncidentTypes();
        expect(result.isSuccess).to.be.true;
        expect(result.getValue()).to.have.lengthOf(0);
    });

    // ======================================================
    // DESATIVAÇÃO
    // ======================================================
    it("deve desativar tipo sem filhos", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.deactivateIncidentType(typeId);
        expect(result.isSuccess).to.be.true;

        // Verificar que foi desativado
        const updated = await service.getIncidentTypeById(typeId);
        expect(updated.getValue().isActive).to.be.false;

        // Verificar que não aparece em getAllIncidentTypes
        const all = await service.getAllIncidentTypes();
        expect(all.getValue()).to.have.lengthOf(0);
    });

    it("não deve desativar tipo com filhos ativos", async () => {
        const parent = await service.createIncidentType(baseDTO, createdBy);
        const parentId = parent.getValue().domainId!;

        await service.createIncidentType({
            code: "T-INC002",
            name: "Child Type",
            description: "Child description",
            severity: "Major",
            parentTypeId: parentId,
            isActive: true
        }, createdBy);

        const result = await service.deactivateIncidentType(parentId);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Cannot deactivate type with active children");
    });

    it("deve permitir desativar tipo após desativar todos os filhos", async () => {
        const parent = await service.createIncidentType(baseDTO, createdBy);
        const parentId = parent.getValue().domainId!;

        const child = await service.createIncidentType({
            code: "T-INC002",
            name: "Child Type",
            description: "Child description",
            severity: "Major",
            parentTypeId: parentId,
            isActive: true
        }, createdBy);
        const childId = child.getValue().domainId!;

        // Desativar filho primeiro
        await service.deactivateIncidentType(childId);

        // Agora deve conseguir desativar o parent
        const result = await service.deactivateIncidentType(parentId);
        expect(result.isSuccess).to.be.true;
    });

    it("não deve desativar tipo inexistente", async () => {
        const result = await service.deactivateIncidentType("non-existent-id-12345");
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Incident type not found");
    });

    it("deve permitir desativar tipo já inativo", async () => {
        const created = await service.createIncidentType({ ...baseDTO, isActive: false }, createdBy);
        const typeId = created.getValue().domainId!;

        const result = await service.deactivateIncidentType(typeId);
        expect(result.isSuccess).to.be.true;
    });

    // ======================================================
    // VALIDAÇÕES DE REPOSITÓRIO
    // ======================================================
    it("deve verificar se tipo existe no repositório", async () => {
        const result = await service.createIncidentType(baseDTO, createdBy);
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();

        const exists = await repo.exists(incidentType);
        expect(exists).to.be.false; // Diferente domainId
    });

    it("deve buscar tipo por código usando repositório", async () => {
        await service.createIncidentType(baseDTO, createdBy);

        const found = await repo.findByCode(baseDTO.code);
        expect(found).to.not.be.null;
        expect(found!.code).to.equal(baseDTO.code);
        expect(found!.name).to.equal(baseDTO.name);
    });

    it("deve retornar null ao buscar código inexistente", async () => {
        const found = await repo.findByCode("T-INC999");
        expect(found).to.be.null;
    });

    // ======================================================
    // TESTES DE PERSISTÊNCIA E MAPEAMENTO
    // ======================================================
    it("deve persistir e recuperar todas as propriedades corretamente", async () => {
        const created = await service.createIncidentType(baseDTO, createdBy);
        const typeId = created.getValue().domainId!;

        const retrieved = await service.getIncidentTypeById(typeId);
        const dto = retrieved.getValue();

        expect(dto.code).to.equal(baseDTO.code);
        expect(dto.name).to.equal(baseDTO.name);
        expect(dto.description).to.equal(baseDTO.description);
        expect(dto.severity).to.equal(baseDTO.severity);
        expect(dto.isActive).to.equal(baseDTO.isActive);
        expect(dto.createdBy).to.equal(createdBy);
        expect(dto.createdAt).to.exist;
    });

   
});