import { Repo } from "../../core/infra/Repo";
import { VesselVisitExecution } from "../../domain/vesselVisitExecution";
import { VesselVisitExecutionId } from "../../domain/vesselVisitExecutionID";

export default interface IVVERepo extends Repo<VesselVisitExecution> {
    save(vve: VesselVisitExecution): Promise<VesselVisitExecution>;
    findByDomainId(id: VesselVisitExecutionId | string): Promise<VesselVisitExecution | null>;
    findByVvnId(vvnId: string): Promise<VesselVisitExecution | null>;
    findAll(): Promise<VesselVisitExecution[]>;
}