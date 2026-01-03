import { expect } from "chai";
import "mocha";
import { Result } from "../../src/core/logic/Result";
import ComplementaryTaskCategoryService from "../../src/services/complementaryTaskCategoryService";
import { ComplementaryTaskCategory } from "../../src/domain/complementaryTaskCategory";
import IComplementaryTaskCategoryDTO from "../../src/dto/IComplementaryTaskCategoryDTO";

// ======================================================
// Mock de repositório
// ======================================================
class MockCategoryRepo {
    saved: ComplementaryTaskCategory[] = [];
    categories: ComplementaryTaskCategory[] = [];

    async save(category: ComplementaryTaskCategory): Promise<ComplementaryTaskCategory> {
        const index = this.categories.findIndex(c => c.id === category.id);
        if (index === -1) {
            this.categories.push(category);
        } else {
            this.categories[index] = category;
        }
        this.saved.push(category);
        return category;
    }

    async findByDomainId(id: string): Promise<ComplementaryTaskCategory | null> {
        return this.categories.find(c => c.id.toString() === id) || null;
    }

    async findByCode(code: string): Promise<ComplementaryTaskCategory | null> {
        return this.categories.find(c => c.code === code) || null;
    }

    async findByName(name: string): Promise<ComplementaryTaskCategory[]> {
        return this.categories.filter(c => c.name.toLowerCase().includes(name.toLowerCase()));
    }

    async findAll(): Promise<ComplementaryTaskCategory[]> {
        return this.categories;
    }
}

// ======================================================
// Testes multilayer
// ======================================================
describe("ComplementaryTaskCategory — Testes funcionais multilayer (SUT = Service + Repo + Domain)", () => {
    let service: ComplementaryTaskCategoryService;
    let repo: MockCategoryRepo;

    const baseDTO: IComplementaryTaskCategoryDTO = {
        code: "CTC001",
        name: "Safety Check",
        description: "Onboard safety inspection",
        defaultDuration: "1h",
        expectedImpact: "Minor delay"
    };

    beforeEach(() => {
        repo = new MockCategoryRepo();
        service = new ComplementaryTaskCategoryService(repo as any);
    });

    // ======================================================
    // CREATE
    // ======================================================
    it("deve criar uma categoria válida via service e salvar no repo", async () => {
        const result = await service.createCategory(baseDTO);
        expect(result.isSuccess).to.be.true;

        const categoryDTO = result.getValue();
        expect(categoryDTO.code).to.equal("CTC001");
        expect(repo.saved.length).to.equal(1);
        expect(repo.saved[0].name).to.equal("Safety Check");
    });

    it("falha ao criar categoria com código repetido", async () => {
        await service.createCategory(baseDTO);
        const result = await service.createCategory(baseDTO);

        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.contain("already exists");
    });

    it("falha ao criar categoria com código inválido (service valida regex)", async () => {
        const invalidDTO = { ...baseDTO, code: "abc1" };
        const result = await service.createCategory(invalidDTO);
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.contain("Invalid code format");
    });

    // ======================================================
    // UPDATE
    // ======================================================
    it("deve atualizar uma categoria existente", async () => {
        const createRes = await service.createCategory(baseDTO);
        const id = createRes.getValue().id!;
        const updatedDTO: IComplementaryTaskCategoryDTO = {
            id,
            code: "CTC001", // não muda
            name: "Security Check",
            description: "Customs inspection",
            defaultDuration: "2h",
            expectedImpact: "Major delay"
        };

        const updateRes = await service.updateCategory(updatedDTO);
        expect(updateRes.isSuccess).to.be.true;
        expect(updateRes.getValue().name).to.equal("Security Check");

        const categoryInRepo = await repo.findByDomainId(id);
        expect(categoryInRepo!.name).to.equal("Security Check");
    });

    it("falha ao atualizar categoria inexistente", async () => {
        const result = await service.updateCategory({ ...baseDTO, id: "nonexistent" });
        expect(result.isFailure).to.be.true;
        expect(result.errorValue()).to.contain("not found");
    });

    // ======================================================
    // GET / LIST
    // ======================================================
    it("deve buscar categoria por ID", async () => {
        const createRes = await service.createCategory(baseDTO);
        const id = createRes.getValue().id!;

        const getRes = await service.getCategoryById(id);
        expect(getRes.isSuccess).to.be.true;
        expect(getRes.getValue().code).to.equal("CTC001");
    });

    it("falha ao buscar categoria por ID inexistente", async () => {
        const getRes = await service.getCategoryById("nonexistent");
        expect(getRes.isFailure).to.be.true;
    });

    it("deve listar todas as categorias", async () => {
        await service.createCategory(baseDTO);
        await service.createCategory({ ...baseDTO, code: "CTC002", name: "Hull Repair", description: "Hull inspection" });

        const listRes = await service.getAllCategories();
        expect(listRes.isSuccess).to.be.true;
        expect(listRes.getValue().length).to.equal(2);
    });

    it("deve buscar categoria por código", async () => {
        await service.createCategory(baseDTO);
        const codeRes = await service.getCategoryByCode("CTC001");
        expect(codeRes.isSuccess).to.be.true;
        expect(codeRes.getValue().name).to.equal("Safety Check");
    });

    it("falha ao buscar categoria por código inexistente", async () => {
        const codeRes = await service.getCategoryByCode("NONEXIST");
        expect(codeRes.isFailure).to.be.true;
    });

    it("deve buscar categorias por nome parcial", async () => {
        await service.createCategory(baseDTO);
        await service.createCategory({ ...baseDTO, code: "CTC002", name: "Hull Repair", description: "Hull inspection" });

        const searchRes = await service.searchCategoriesByName("Hull");
        expect(searchRes.isSuccess).to.be.true;
        expect(searchRes.getValue().length).to.equal(1);
        expect(searchRes.getValue()[0].name).to.equal("Hull Repair");
    });

});
