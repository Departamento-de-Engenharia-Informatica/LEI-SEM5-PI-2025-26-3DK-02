export default interface IComplementaryTaskDTO {
    id?: string;
    vesselVisitId: string; // reference to Vessel Visit Notification / Execution
    categoryId: string; // ComplementaryTaskCategory domain id
    title: string;
    description?: string;
    startTime: string; // ISO
    endTime?: string; // ISO
    runsInParallel: boolean; // true => runs in parallel with cargo ops; false => suspends cargo ops
}

