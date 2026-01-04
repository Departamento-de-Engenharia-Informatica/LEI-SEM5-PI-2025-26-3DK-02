import { expect } from "chai";
import { IncidentType } from "../../src/domain/incidentType";

describe("IncidentType — Testes funcionais de caixa opaca (SUT = classe)", () => {

    const baseDTO = {
        code: "T-INC001",
        name: "Equipment Failure",
        description: "Failure in port equipment",
        severity: "Major" as const,
        isActive: true
    };

    const createdBy = "admin-user-1";

    // ======================================================
    // CREATE
    // ======================================================
    it("deve criar um tipo de incidente válido", () => {
        const result = IncidentType.create(baseDTO, createdBy);
        expect(result.isSuccess).to.be.true;

        const incidentType = result.getValue();
        expect(incidentType.code).to.equal(baseDTO.code);
        expect(incidentType.name).to.equal(baseDTO.name);
        expect(incidentType.description).to.equal(baseDTO.description);
        expect(incidentType.severity).to.equal(baseDTO.severity);
        expect(incidentType.isActive).to.be.true;
        expect(incidentType.createdBy).to.equal(createdBy);
        expect(incidentType.createdAt).to.be.instanceOf(Date);
    });

    it("deve criar tipo como ativo por default se isActive não for fornecido", () => {
        const { isActive, ...dtoWithoutActive } = baseDTO;
        const result = IncidentType.create(dtoWithoutActive as any, createdBy);
        expect(result.isSuccess).to.be.true;

        const incidentType = result.getValue();
        expect(incidentType.isActive).to.be.true;
    });

    it("deve criar tipo com parentTypeId se fornecido", () => {
        const dtoWithParent = { ...baseDTO, parentTypeId: "parent-type-id-123" };
        const result = IncidentType.create(dtoWithParent, createdBy);
        expect(result.isSuccess).to.be.true;

        const incidentType = result.getValue();
        expect(incidentType.parentTypeId).to.equal("parent-type-id-123");
        expect(incidentType.isRootType).to.be.false;
    });

    it("deve identificar tipo root quando não tem parentTypeId", () => {
        const result = IncidentType.create(baseDTO, createdBy);
        expect(result.isSuccess).to.be.true;

        const incidentType = result.getValue();
        expect(incidentType.isRootType).to.be.true;
        expect(incidentType.parentTypeId).to.be.undefined;
    });

    // ======================================================
    // VALIDAÇÕES DE CÓDIGO
    // ======================================================
    it("deve falhar se código estiver vazio", () => {
        const result = IncidentType.create({ ...baseDTO, code: "" }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Code is required");
    });

    it("deve falhar se código não seguir o formato T-INCxxx", () => {
        const invalidCodes = [
            "INC001",      // sem prefixo T-
            "T-INC01",     // apenas 2 dígitos
            "T-INC1",      // apenas 1 dígito
            "T-INC0001",   // 4 dígitos
            "T-INCABC",    // letras em vez de números
            "T-inc001",    // minúsculas
            "TINC001",     // sem hífen
        ];

        invalidCodes.forEach(code => {
            const result = IncidentType.create({ ...baseDTO, code }, createdBy);
            expect(result.isFailure).to.be.true;
            expect(result.errorValue()).to.include("Code must follow format T-INCxxx");
        });
    });

    it("deve aceitar códigos válidos no formato T-INCxxx", () => {
        const validCodes = ["T-INC000", "T-INC001", "T-INC999", "T-INC123"];

        validCodes.forEach(code => {
            const result = IncidentType.create({ ...baseDTO, code }, createdBy);
            expect(result.isSuccess).to.be.true;
        });
    });

    // ======================================================
    // VALIDAÇÕES DE NOME E DESCRIÇÃO
    // ======================================================
    it("deve falhar se nome estiver vazio", () => {
        const result = IncidentType.create({ ...baseDTO, name: "" }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Name is required");
    });

    it("deve falhar se nome for undefined", () => {
        const { name, ...dtoWithoutName } = baseDTO;
        const result = IncidentType.create(dtoWithoutName as any, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Name is required");
    });

    it("deve falhar se descrição estiver vazia", () => {
        const result = IncidentType.create({ ...baseDTO, description: "" }, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Description is required");
    });

    it("deve falhar se descrição for undefined", () => {
        const { description, ...dtoWithoutDesc } = baseDTO;
        const result = IncidentType.create(dtoWithoutDesc as any, createdBy);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Description is required");
    });

    // ======================================================
    // VALIDAÇÕES DE SEVERIDADE
    // ======================================================
    it("deve falhar se severidade não for válida", () => {
        const invalidSeverities = ["Low", "High", "Urgent", "minor", "MAJOR"];

        invalidSeverities.forEach(severity => {
            const result = IncidentType.create({ ...baseDTO, severity: severity as any }, createdBy);
            expect(result.isFailure).to.be.true;
            expect(result.errorValue()).to.include("Severity must be Minor, Major, or Critical");
        });
    });

    it("deve aceitar todas as severidades válidas", () => {
        const validSeverities: Array<"Minor" | "Major" | "Critical"> = ["Minor", "Major", "Critical"];

        validSeverities.forEach(severity => {
            const result = IncidentType.create({ ...baseDTO, severity }, createdBy);
            expect(result.isSuccess).to.be.true;
            expect(result.getValue().severity).to.equal(severity);
        });
    });

    // ======================================================
    // UPDATE
    // ======================================================
    it("deve atualizar nome do tipo", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();
        const newName = "Updated Equipment Failure";

        const result = incidentType.update({ name: newName });
        expect(result.isSuccess).to.be.true;
        expect(incidentType.name).to.equal(newName);
    });

    it("deve atualizar descrição do tipo", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();
        const newDescription = "Updated description for equipment failures";

        const result = incidentType.update({ description: newDescription });
        expect(result.isSuccess).to.be.true;
        expect(incidentType.description).to.equal(newDescription);
    });

    it("deve atualizar severidade do tipo", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();

        const result = incidentType.update({ severity: "Critical" });
        expect(result.isSuccess).to.be.true;
        expect(incidentType.severity).to.equal("Critical");
    });

    it("deve atualizar múltiplos campos simultaneamente", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();

        const result = incidentType.update({
            name: "New Name",
            description: "New Description",
            severity: "Minor",
            isActive: false
        });

        expect(result.isSuccess).to.be.true;
        expect(incidentType.name).to.equal("New Name");
        expect(incidentType.description).to.equal("New Description");
        expect(incidentType.severity).to.equal("Minor");
        expect(incidentType.isActive).to.be.false;
    });

    it("deve falhar ao atualizar nome para vazio", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();

        const result = incidentType.update({ name: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.include("Name cannot be empty");
    });

    it("não deve alterar campos não especificados no update", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();
        const originalName = incidentType.name;
        const originalSeverity = incidentType.severity;

        incidentType.update({ description: "New description only" });

        expect(incidentType.name).to.equal(originalName);
        expect(incidentType.severity).to.equal(originalSeverity);
        expect(incidentType.description).to.equal("New description only");
    });

    // ======================================================
    // ATIVAÇÃO/DESATIVAÇÃO
    // ======================================================
    it("deve desativar tipo de incidente", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();
        expect(incidentType.isActive).to.be.true;

        incidentType.deactivate();
        expect(incidentType.isActive).to.be.false;
    });

    it("deve ativar tipo de incidente", () => {
        const incidentType = IncidentType.create({ ...baseDTO, isActive: false }, createdBy).getValue();
        expect(incidentType.isActive).to.be.false;

        incidentType.activate();
        expect(incidentType.isActive).to.be.true;
    });

    it("deve permitir ativar tipo já ativo", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();
        expect(incidentType.isActive).to.be.true;

        incidentType.activate();
        expect(incidentType.isActive).to.be.true;
    });

    it("deve permitir desativar tipo já inativo", () => {
        const incidentType = IncidentType.create({ ...baseDTO, isActive: false }, createdBy).getValue();
        incidentType.deactivate();
        incidentType.deactivate();
        expect(incidentType.isActive).to.be.false;
    });

    // ======================================================
    // GETTERS
    // ======================================================
    it("getters devem retornar valores corretos", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();

        expect(incidentType.code).to.equal(baseDTO.code);
        expect(incidentType.name).to.equal(baseDTO.name);
        expect(incidentType.description).to.equal(baseDTO.description);
        expect(incidentType.severity).to.equal(baseDTO.severity);
        expect(incidentType.isActive).to.equal(baseDTO.isActive);
        expect(incidentType.createdBy).to.equal(createdBy);
        expect(incidentType.createdAt).to.be.instanceOf(Date);
        expect(incidentType.id).to.exist;
        expect(incidentType.incidentTypeId).to.exist;
        expect(incidentType.isRootType).to.be.true;
    });

    it("deve retornar incidentTypeId com wrapper correto", () => {
        const incidentType = IncidentType.create(baseDTO, createdBy).getValue();
        const typeId = incidentType.incidentTypeId;

        expect(typeId).to.exist;
        expect(typeId.id.toString()).to.equal(incidentType.id.toString());
    });
});