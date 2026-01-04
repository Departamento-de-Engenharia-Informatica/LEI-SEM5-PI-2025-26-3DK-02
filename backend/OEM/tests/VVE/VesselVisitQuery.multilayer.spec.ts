import { expect } from "chai";

// Mock simples de repositório que retorna um conjunto fixo de VVEs
class MockVVERepository {
    private vvEs: any[];

    constructor(vvEs: any[]) {
        this.vvEs = vvEs;
    }

    async getAll() {
        // simula chamada async a DB / API
        return JSON.parse(JSON.stringify(this.vvEs));
    }
}

// Serviço de consulta usado apenas para os testes 
class VVEQueryService {
    private repo: MockVVERepository;

    constructor(repo: MockVVERepository) {
        this.repo = repo;
    }

    private toMinutes(diffMs: number) {
        return Math.round(diffMs / 60000);
    }

    private computeMetrics(vve: any) {
        const aArrival = vve.actualArrivalTime ? new Date(vve.actualArrivalTime) : null;
        const aDeparture = vve.actualDepartureTime ? new Date(vve.actualDepartureTime) : null;
        const berthStart = vve.berthStartTime ? new Date(vve.berthStartTime) : null;
        const berthEnd = vve.berthEndTime ? new Date(vve.berthEndTime) : null;
        const plannedArrival = vve.plannedArrivalTime ? new Date(vve.plannedArrivalTime) : null;
        const plannedDeparture = vve.plannedDepartureTime ? new Date(vve.plannedDepartureTime) : null;

        const totalTurnaround = (aArrival && aDeparture) ? this.toMinutes(aDeparture.getTime() - aArrival.getTime()) : null;
        const berthOccupancy = (berthStart && berthEnd) ? this.toMinutes(berthEnd.getTime() - berthStart.getTime()) : null;
        const waitingForBerthing = (aArrival && berthStart) ? Math.max(0, this.toMinutes(berthStart.getTime() - aArrival.getTime())) : null;
        const arrivalDelay = (plannedArrival && aArrival) ? this.toMinutes(aArrival.getTime() - plannedArrival.getTime()) : null;
        const departureDelay = (plannedDeparture && aDeparture) ? this.toMinutes(aDeparture.getTime() - plannedDeparture.getTime()) : null;

        // operações: Soma de atrasos por operação 
        let operationsDelay = 0;
        if (Array.isArray(vve.operations)) {
            for (const op of vve.operations) {
                if (op.plannedEnd && op.actualEnd) {
                    const pEnd = new Date(op.plannedEnd);
                    const aEnd = new Date(op.actualEnd);
                    const d = this.toMinutes(aEnd.getTime() - pEnd.getTime());
                    if (d > 0) operationsDelay += d;
                }
            }
        }

        return {
            totalTurnaround,
            berthOccupancy,
            waitingForBerthing,
            arrivalDelay,
            departureDelay,
            operationsDelay
        };
    }

    async search(filter: { from?: string; to?: string; vesselIdentifier?: string; status?: string }) {
        const all = await this.repo.getAll();

        const from = filter.from ? new Date(filter.from) : null;
        const to = filter.to ? new Date(filter.to) : null;

        const filtered = all.filter((vve: any) => {
            // filtrar por navio
            if (filter.vesselIdentifier && vve.vesselIdentifier !== filter.vesselIdentifier) return false;
            // filtrar por status
            if (filter.status && vve.status !== filter.status) return false;
            // filtrar por período: considera actualArrivalTime como referência
            if (from || to) {
                const arrival = vve.actualArrivalTime ? new Date(vve.actualArrivalTime) : null;
                if (!arrival) return false;
                if (from && arrival < from) return false;
                if (to && arrival > to) return false;
            }
            return true;
        });

        // mapear resultados e anexar métricas
        return filtered.map((vve: any) => ({
            vvnId: vve.vvnId,
            vesselIdentifier: vve.vesselIdentifier,
            status: vve.status,
            actualArrivalTime: vve.actualArrivalTime,
            actualDepartureTime: vve.actualDepartureTime,
            metrics: this.computeMetrics(vve)
        }));
    }
}

describe("VVE Query / List - US 4.1.10 (filtragem e métricas)", () => {
    let repo: MockVVERepository;
    let service: VVEQueryService;

    const sampleVVEs = [
        {
            vvnId: "VVN-100",
            vesselIdentifier: "MSC Aurora",
            status: "Completed",
            actualArrivalTime: "2025-01-01T08:00:00Z",
            actualDepartureTime: "2025-01-01T20:00:00Z",
            plannedArrivalTime: "2025-01-01T07:30:00Z",
            plannedDepartureTime: "2025-01-01T19:00:00Z",
            berthStartTime: "2025-01-01T09:00:00Z",
            berthEndTime: "2025-01-01T18:00:00Z",
            operations: [
                { name: "load", plannedEnd: "2025-01-01T12:00:00Z", actualEnd: "2025-01-01T12:30:00Z" },
                { name: "discharge", plannedEnd: "2025-01-01T17:00:00Z", actualEnd: "2025-01-01T17:10:00Z" }
            ]
        },
        {
            vvnId: "VVN-200",
            vesselIdentifier: "HMM Truth",
            status: "In Progress",
            actualArrivalTime: "2025-01-05T06:00:00Z",
            actualDepartureTime: null,
            plannedArrivalTime: "2025-01-05T05:50:00Z",
            plannedDepartureTime: null,
            berthStartTime: "2025-01-05T08:00:00Z",
            berthEndTime: null,
            operations: []
        },
        {
            vvnId: "VVN-300",
            vesselIdentifier: "MSC Aurora",
            status: "Delayed",
            actualArrivalTime: "2025-02-01T10:00:00Z",
            actualDepartureTime: "2025-02-01T18:00:00Z",
            plannedArrivalTime: "2025-02-01T08:00:00Z",
            plannedDepartureTime: "2025-02-01T17:00:00Z",
            berthStartTime: "2025-02-01T11:00:00Z",
            berthEndTime: "2025-02-01T17:30:00Z",
            operations: [
                { name: "ops1", plannedEnd: "2025-02-01T13:00:00Z", actualEnd: "2025-02-01T13:30:00Z" }
            ]
        }
    ];

    beforeEach(() => {
        repo = new MockVVERepository(sampleVVEs);
        service = new VVEQueryService(repo);
    });

    it("deve filtrar por intervalo de datas (only arrivals dentro do período)", async () => {
        const res = await service.search({ from: "2025-01-01T00:00:00Z", to: "2025-01-31T23:59:59Z" });
        // espera encontrar VVN-100 e VVN-200 (fevereiro está fora)
        const ids = res.map(r => r.vvnId);
        expect(ids).to.include("VVN-100");
        expect(ids).to.include("VVN-200");
        expect(ids).to.not.include("VVN-300");
        // cada resultado deve conter métricas calculadas (mesmo que algumas sejam null)
        for (const r of res) {
            expect(r).to.have.property("metrics");
            expect(r.metrics).to.have.property("totalTurnaround");
            expect(r.metrics).to.have.property("berthOccupancy");
        }
    });

    it("deve filtrar por vesselIdentifier", async () => {
        const res = await service.search({ vesselIdentifier: "MSC Aurora" });
        expect(res.length).to.equal(2);
        expect(res.map(r => r.vvnId)).to.have.members(["VVN-100", "VVN-300"]);
    });

    it("deve filtrar por status", async () => {
        const res = await service.search({ status: "In Progress" });
        expect(res.length).to.equal(1);
        expect(res[0].vvnId).to.equal("VVN-200");
    });

    it("deve calcular métricas corretamente para um VVE completo", async () => {
        const res = await service.search({ vesselIdentifier: "MSC Aurora" });
        const vvn100 = res.find(r => r.vvnId === "VVN-100");
        expect(vvn100).to.exist;

        // totalTurnaround: 08:00 -> 20:00 = 12h = 720 minutos
        expect(vvn100.metrics.totalTurnaround).to.equal(720);

        // berthOccupancy: 09:00 -> 18:00 = 9h = 540 minutos
        expect(vvn100.metrics.berthOccupancy).to.equal(540);

        // waitingForBerthing: 09:00 - 08:00 = 60 minutos
        expect(vvn100.metrics.waitingForBerthing).to.equal(60);

        // arrivalDelay: actual 08:00 - planned 07:30 = 30 minutos
        expect(vvn100.metrics.arrivalDelay).to.equal(30);

        // departureDelay: actual 20:00 - planned 19:00 = 60 minutos
        expect(vvn100.metrics.departureDelay).to.equal(60);

        // operationsDelay: (30 + 10) = 40 minutos
        expect(vvn100.metrics.operationsDelay).to.equal(40);
    });
});
