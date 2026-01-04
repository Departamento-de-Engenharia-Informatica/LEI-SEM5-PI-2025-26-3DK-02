// IVVEService.ts
import { Result } from "../../core/logic/Result";
import IVVEDTO from "../../dto/IVesselVisitExecutionDTO";

export default interface IVVEService {
    createVVE(dto: IVVEDTO): Promise<Result<IVVEDTO>>;
    getAllVves(): Promise<Result<IVVEDTO[]>>;
    getVVEByVvnId(vvnId: string): Promise<Result<IVVEDTO[]>>;
    updateVVE(vveDTO: IVVEDTO, operatorId: string): Promise<Result<IVVEDTO>>;
    updateBerthAndDock(
        vveId: string,
        actualBerthTime: string,
        actualDockId: string,
        operatorId: string
    ): Promise<Result<IVVEDTO>>;

    // US 4.1.9
    startOperation(
        vveId: string,
        operationId: string,
        actualStartTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Promise<Result<IVVEDTO>>;

    completeOperation(
        vveId: string,
        operationId: string,
        actualEndTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Promise<Result<IVVEDTO>>;

    updateExecutedOperation(
        vveId: string,
        operationId: string,
        updates: {
            actualStartTime?: number;
            actualEndTime?: number;
            cranesUsed?: number;
        },
        operatorId: string
    ): Promise<Result<IVVEDTO>>;

    // US 4.1.11 - Mark VVE as completed
    completeVVE(
        vveId: string,
        actualUnberthTime: string,
        actualPortDepartureTime: string,
        operatorId: string,
        metrics?: {
            totalTurnaroundMinutes?: number | null;
            berthOccupancyMinutes?: number | null;
            waitingForBerthMinutes?: number | null;
            arrivalDelayMinutes?: number | null;
            departureDelayMinutes?: number | null;
            operationsDelayMinutes?: number | null;
            departureOffsetMinutes?: number | null;
        }
    ): Promise<Result<IVVEDTO>>;

    queryVves?(options: {
        startDate?: string;
        endDate?: string;
        vesselIdentifier?: string;
        vvnId?: string;
        status?: string;
        page?: number;
        pageSize?: number;
    }): Promise<Result<{ items: IVVEDTO[]; total: number; page: number; pageSize: number }>>;
}