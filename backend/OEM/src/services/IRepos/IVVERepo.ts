import { Repo } from "../../core/infra/Repo";
import { VesselVisitExecution } from "../../domain/vesselVisitExecution";
import { VesselVisitExecutionId } from "../../domain/vesselVisitExecutionID";

export default interface IVVERepo extends Repo<VesselVisitExecution> {
    save(vve: VesselVisitExecution): Promise<VesselVisitExecution>;
    findByDomainId(id: VesselVisitExecutionId | string): Promise<VesselVisitExecution | null>;
    findByVvnId(vvnId: string): Promise<VesselVisitExecution[]>;
    findAll(): Promise<VesselVisitExecution[]>;

    // Added: find by filter with pagination support
    findByFilter(filter: {
        startDate?: Date;
        endDate?: Date;
        vesselIdentifier?: string;
        status?: string;
        skip?: number;
        limit?: number;
    }): Promise<{ items: VesselVisitExecution[]; total: number }>;

    // Added: find by filter with pagination support
    findByFilter(filter: {
        startDate?: Date;
        endDate?: Date;
        vesselIdentifier?: string;
        status?: string;
        skip?: number;
        limit?: number;
    }): Promise<{ items: VesselVisitExecution[]; total: number }>;
}