// IDataSchema/IResourceSummaryPersistence.ts
import { IResourceUsagePersistence } from './IResourceUsagePersistence';

export interface IResourceSummaryPersistence {
    domainId: string;
    vvnId: string;
    date: string;
    totalResourcesUsed: number;
    createdBy: string;
    resources: IResourceUsagePersistence[];
    auditLogs?: Array<{
        timestamp: number;
        updatedBy: string;
        changeReason: string;
        fieldsChanged: string[];
    }>;
}
