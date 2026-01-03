export interface IComplementaryTaskPersistence {
    domainId: string;
    vesselVisitId: string;
    categoryId: string;
    title: string;
    description?: string;
    startTime: string;
    endTime?: string;
    runsInParallel: boolean;
    createdAt?: Date;
    updatedAt?: Date;
}

