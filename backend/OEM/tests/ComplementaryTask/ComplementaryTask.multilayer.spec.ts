// language: typescript
import { expect } from "chai";

// Mock simples de repositório para Complementary Tasks
class MockTaskRepository {
    private tasks: any[] = [];

    constructor(initial: any[] = []) {
        this.tasks = initial.map(t => JSON.parse(JSON.stringify(t)));
    }

    async getAll() {
        return JSON.parse(JSON.stringify(this.tasks));
    }

    async insert(task: any) {
        this.tasks.push(JSON.parse(JSON.stringify(task)));
        return task;
    }

    async update(id: string, patch: any) {
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx === -1) return null;
        this.tasks[idx] = { ...this.tasks[idx], ...JSON.parse(JSON.stringify(patch)) };
        return this.tasks[idx];
    }

    async delete(id: string) {
        const idx = this.tasks.findIndex(t => t.id === id);
        if (idx === -1) return false;
        this.tasks.splice(idx, 1);
        return true;
    }

    async findById(id: string) {
        const t = this.tasks.find(x => x.id === id);
        return t ? JSON.parse(JSON.stringify(t)) : null;
    }
}

// Serviço que implementa CRUD, busca/filtragem e cálculo de impacto
class ComplementaryTaskService {
    private repo: MockTaskRepository;
    private idCounter = 1;

    constructor(repo: MockTaskRepository) {
        this.repo = repo;
    }

    private genId() {
        return `CT-${(this.idCounter++).toString().padStart(4, "0")}`;
    }

    private toDate(s?: string | Date | null) {
        if (!s) return null;
        return (s instanceof Date) ? s : new Date(s);
    }

    // identifica se uma tarefa está atualmente a impactar operações:
    // condição simples: status === "ongoing" && suspendOperations === true
    private isImpacting(task: any) {
        return task.status === "ongoing" && task.suspendOperations === true;
    }

    async create(task: {
        category: string;
        team: string;
        startTime: string;
        endTime?: string | null;
        status: string;
        vesselVvnId: string;
        suspendOperations?: boolean;
        notes?: string;
    }) {
        const id = this.genId();
        const newTask = {
            id,
            category: task.category,
            team: task.team,
            startTime: task.startTime,
            endTime: task.endTime || null,
            status: task.status,
            vesselVvnId: task.vesselVvnId,
            suspendOperations: !!task.suspendOperations,
            notes: task.notes || null,
            createdAt: new Date().toISOString()
        };
        await this.repo.insert(newTask);
        return newTask;
    }

    async getById(id: string) {
        const t = await this.repo.findById(id);
        if (!t) return null;
        return { ...t, impactingOperations: this.isImpacting(t) };
    }

    async update(id: string, patch: any) {
        const updated = await this.repo.update(id, patch);
        if (!updated) return null;
        return { ...updated, impactingOperations: this.isImpacting(updated) };
    }

    async delete(id: string) {
        return this.repo.delete(id);
    }

    // busca com filtros: vesselVvnId, status, intervalo (startTime dentro do intervalo)
    async search(filter: { from?: string; to?: string; vesselVvnId?: string; status?: string }) {
        const all = await this.repo.getAll();
        const from = filter.from ? new Date(filter.from) : null;
        const to = filter.to ? new Date(filter.to) : null;

        const filtered = all.filter((t: any) => {
            if (filter.vesselVvnId && t.vesselVvnId !== filter.vesselVvnId) return false;
            if (filter.status && t.status !== filter.status) return false;
            if (from || to) {
                const start = this.toDate(t.startTime);
                if (!start) return false;
                if (from && start < from) return false;
                if (to && start > to) return false;
            }
            return true;
        });

        return filtered.map((t: any) => ({
            ...t,
            impactingOperations: this.isImpacting(t)
        }));
    }
}

describe("Complementary Tasks - US 4.1.15 (CRUD, filtros e impacto)", () => {
    let repo: MockTaskRepository;
    let service: ComplementaryTaskService;

    const sampleTasks = [
        {
            id: "CT-0001",
            category: "Inspection",
            team: "Port Authority",
            startTime: "2025-01-01T10:00:00Z",
            endTime: "2025-01-01T11:00:00Z",
            status: "completed",
            vesselVvnId: "VVN-100",
            suspendOperations: false,
            notes: "Routine inspection"
        },
        {
            id: "CT-0002",
            category: "Maintenance",
            team: "Engineering",
            startTime: "2025-01-05T07:00:00Z",
            endTime: null,
            status: "ongoing",
            vesselVvnId: "VVN-200",
            suspendOperations: true,
            notes: "Engine maintenance - blocking ops"
        },
        {
            id: "CT-0003",
            category: "Cleaning",
            team: "Deck Crew",
            startTime: "2025-02-01T12:00:00Z",
            endTime: "2025-02-01T13:00:00Z",
            status: "completed",
            vesselVvnId: "VVN-100",
            suspendOperations: false,
            notes: null
        }
    ];

    beforeEach(() => {
        repo = new MockTaskRepository(sampleTasks);
        service = new ComplementaryTaskService(repo);
    });

    it("deve atualizar uma tarefa existente e refletir alteração de impacto", async () => {
        // CT-0002 é ongoing e suspendOperations=true inicialmente impacting
        let t = await service.getById("CT-0002");
        expect(t).to.exist;
        expect(t.impactingOperations).to.be.true;

        // atualizar para completed -> não impacta
        const updated = await service.update("CT-0002", { status: "completed" });
        expect(updated).to.exist;
        expect(updated.status).to.equal("completed");
        expect(updated.impactingOperations).to.be.false;
    });

    it("deve eliminar uma tarefa", async () => {
        const deleted = await service.delete("CT-0003");
        expect(deleted).to.be.true;
        const missing = await service.getById("CT-0003");
        expect(missing).to.be.null;
    });

    it("deve filtrar por intervalo de datas (startTime dentro do período)", async () => {
        const res = await service.search({ from: "2025-01-01T00:00:00Z", to: "2025-01-31T23:59:59Z" });
        const ids = res.map(r => r.id);
        expect(ids).to.include("CT-0001");
        expect(ids).to.include("CT-0002");
        expect(ids).to.not.include("CT-0003");
    });

    it("deve filtrar por vesselVvnId", async () => {
        const res = await service.search({ vesselVvnId: "VVN-100" });
        expect(res.length).to.equal(2);
        expect(res.map(r => r.id)).to.have.members(["CT-0001", "CT-0003"]);
    });

    it("deve filtrar por status", async () => {
        const res = await service.search({ status: "ongoing" });
        expect(res.length).to.equal(1);
        expect(res[0].id).to.equal("CT-0002");
    });

    it("deve sinalizar corretamente tarefas que impactam operações", async () => {
        const all = await service.search({});
        const impacting = all.find((t: any) => t.id === "CT-0002");
        expect(impacting).to.exist;
        expect(impacting.impactingOperations).to.be.true;

        const nonImpact = all.find((t: any) => t.id === "CT-0001");
        expect(nonImpact).to.exist;
        expect(nonImpact.impactingOperations).to.be.false;
    });
});
