import { expect } from "chai";
import { ComplementaryTaskCategory } from "../../src/domain/complementaryTaskCategory";
import { Result } from "../../src/core/logic/Result";

describe("ComplementaryTaskCategory — Testes funcionais de caixa opaca (SUT = classe)", () => {

    const baseDTO = {
        code: "CTC001",
        name: "Safety Check",
        description: "Onboard safety inspection",
        defaultDuration: "1h",
        expectedImpact: "Minor delay"
    };

    // ======================================================
    // CREATE
    // ======================================================
    it("deve criar categoria válida", () => {
        const result = ComplementaryTaskCategory.create(baseDTO);
        expect(result.isSuccess).to.be.true;

        const category = result.getValue();
        expect(category.code).to.equal("CTC001");
        expect(category.name).to.equal("Safety Check");
        expect(category.description).to.equal("Onboard safety inspection");
        expect(category.defaultDuration).to.equal("1h");
        expect(category.expectedImpact).to.equal("Minor delay");
    });

    it("falha se code estiver vazio", () => {
        const result = ComplementaryTaskCategory.create({ ...baseDTO, code: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.contain("Category code is required");
    });

    it("falha se name estiver vazio", () => {
        const result = ComplementaryTaskCategory.create({ ...baseDTO, name: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.contain("Category name is required");
    });

    it("falha se description estiver vazio", () => {
        const result = ComplementaryTaskCategory.create({ ...baseDTO, description: "" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.contain("Brief description is required");
    });

    // ======================================================
    // PROPRIEDADES
    // ======================================================
    it("permite atualizar nome, descrição, duração e impacto", () => {
        const category = ComplementaryTaskCategory.create(baseDTO).getValue();

        category.name = "Security Check";
        category.description = "Customs inspection";
        category.defaultDuration = "2h";
        category.expectedImpact = "Major delay";

        expect(category.name).to.equal("Security Check");
        expect(category.description).to.equal("Customs inspection");
        expect(category.defaultDuration).to.equal("2h");
        expect(category.expectedImpact).to.equal("Major delay");
    });

    // ======================================================
    // FORMATO DO CÓDIGO
    // ======================================================
    it("aceita códigos válidos (3 letras + 3 números)", () => {
        const result = ComplementaryTaskCategory.create({
            code: "ABC123",
            name: "Test Task",
            description: "Testing"
        });
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().code).to.equal("ABC123");
    });

    it("não valida o formato do código na classe (apenas no service) — teste teórico", () => {
        // A validação do regex é feita no Service, não no domínio
        const result = ComplementaryTaskCategory.create({
            code: "abc12", // inválido mas domínio aceita
            name: "Test Task",
            description: "Testing"
        });
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().code).to.equal("abc12");
    });

    // ======================================================
    // CRIAR CATEGORIA SEM DURACAO OU IMPACTO
    // ======================================================
    it("permite criar categoria sem defaultDuration e expectedImpact", () => {
        const result = ComplementaryTaskCategory.create({
            code: "CTC002",
            name: "Hull Maintenance",
            description: "Hull repair and inspection"
        });

        expect(result.isSuccess).to.be.true;
        const category = result.getValue();
        expect(category.defaultDuration).to.be.undefined;
        expect(category.expectedImpact).to.be.undefined;
    });

    // ======================================================
    // MULTIPLAS INSTANCIAS
    // ======================================================
    it("permite criar múltiplas categorias independentes", () => {
        const cat1 = ComplementaryTaskCategory.create({
            code: "CTC003",
            name: "Deck Cleaning",
            description: "Clean the deck"
        }).getValue();

        const cat2 = ComplementaryTaskCategory.create({
            code: "CTC004",
            name: "Waste Removal",
            description: "Remove waste from ship"
        }).getValue();

        expect(cat1.code).to.equal("CTC003");
        expect(cat2.code).to.equal("CTC004");
        expect(cat1.name).to.not.equal(cat2.name);
    });

    // ======================================================
    // EDGE CASES
    // ======================================================
    it("aceita nomes e descrições com espaços e caracteres especiais", () => {
        const result = ComplementaryTaskCategory.create({
            code: "CTC005",
            name: "Security & Safety",
            description: "Check: deck, hull & engines!"
        });
        expect(result.isSuccess).to.be.true;
        const cat = result.getValue();
        expect(cat.name).to.equal("Security & Safety");
        expect(cat.description).to.equal("Check: deck, hull & engines!");
    });
});
