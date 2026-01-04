// VesselVisitExecutionService.ts
import { Service, Inject } from "typedi";
import config from "../../config";
import { Result } from "../core/logic/Result";

import IVVEService from "./IServices/IVVEService";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import { VesselVisitExecutionMap } from "../mappers/VesselVisitExecutionMap";

import IVVERepo from "../services/IRepos/IVVERepo";

@Service()
export default class VesselVisitExecutionService implements IVVEService {

    constructor(
        @Inject(config.repos.vve.name) private vveRepo: IVVERepo
    ) {}

    public async createVVE(dto: IVVEDTO): Promise<Result<IVVEDTO>> {
        try {
            const vveOrError = VesselVisitExecution.create(dto);

            if (vveOrError.isFailure) {
                return Result.fail<IVVEDTO>(vveOrError.errorValue());
            }

            const vve = vveOrError.getValue();
            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to create VVE: ${error.message}`
            );
        }
    }

    public async getAllVves(): Promise<Result<IVVEDTO[]>> {
        const vves = await this.vveRepo.findAll();
        return Result.ok(vves.map(VesselVisitExecutionMap.toDTO));
    }

    public async getVVEByVvnId(vvnId: string): Promise<Result<IVVEDTO[]>> {
        const vves = await this.vveRepo.findByVvnId(vvnId);

        if (!vves || vves.length === 0) {
            return Result.fail<IVVEDTO[]>(
                `No execution records found for VVN: ${vvnId}`
            );
        }

        return Result.ok(vves.map(VesselVisitExecutionMap.toDTO));
    }

    // Server-side query with filters and pagination
    public async queryVves(options: {
        startDate?: string;
        endDate?: string;
        vesselIdentifier?: string;
        vvnId?: string;
        status?: string;
        page?: number;
        pageSize?: number;
    }): Promise<Result<{ items: IVVEDTO[]; total: number; page: number; pageSize: number }>> {
        try {
            const page = options.page && options.page > 0 ? options.page : 1;
            const pageSize = options.pageSize && options.pageSize > 0 ? options.pageSize : 50;

            const filter: any = {
                skip: (page - 1) * pageSize,
                limit: pageSize
            };

            if (options.startDate) filter.startDate = new Date(options.startDate);
            if (options.endDate) filter.endDate = new Date(options.endDate);
            if (options.vesselIdentifier) filter.vesselIdentifier = options.vesselIdentifier;
            if (options.vvnId) filter.vvnId = options.vvnId;
            if (options.status) filter.status = options.status;

            const { items, total } = await this.vveRepo.findByFilter(filter);

            const dtoItems = items.map(VesselVisitExecutionMap.toDTO);

            return Result.ok({ items: dtoItems, total, page, pageSize });

        } catch (error: any) {
            return Result.fail<{ items: IVVEDTO[]; total: number; page: number; pageSize: number }>(
                `Failed to query VVEs: ${error.message}`
            );
        }
    }

    public async updateVVE(
        vveDTO: IVVEDTO,
        operatorId: string
    ): Promise<Result<IVVEDTO>> {

        try {
            if (!vveDTO.domainId) {
                return Result.fail<IVVEDTO>(
                    "VVE domainId is required"
                );
            }

            const vve = await this.vveRepo.findByDomainId(
                vveDTO.domainId
            );

            if (!vve) {
                return Result.fail<IVVEDTO>(
                    "Vessel Visit Execution not found"
                );
            }

            if (vve.status !== "In Progress") {
                return Result.fail<IVVEDTO>(
                    "Only an in-progress VVE can be updated"
                );
            }

            if (vveDTO.executedOperations) {
                for (const opDTO of vveDTO.executedOperations) {

                    if (!opDTO.domainId) {
                        return Result.fail<IVVEDTO>(
                            "ExecutedOperation domainId is required"
                        );
                    }

                    const updateResult =
                        vve.updateExecutedOperation(
                            opDTO.domainId,
                            {
                                actualStartTime: opDTO.actualStartTime,
                                actualEndTime: opDTO.actualEndTime,
                                cranesUsed: opDTO.cranesUsed
                            },
                            operatorId
                        );

                    if (updateResult.isFailure) {
                        return Result.fail<IVVEDTO>(
                            (updateResult.errorValue() as any) || "Operation update failed"
                        );
                    }
                }
            }

            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to update VVE: ${error.message}`
            );
        }
    }

    public async updateBerthAndDock(
        vveId: string,
        actualBerthTime: string,
        actualDockId: string,
        operatorId: string
    ): Promise<Result<IVVEDTO>> {

        try {
            const vve = await this.vveRepo.findByDomainId(vveId);

            if (!vve) {
                return Result.fail<IVVEDTO>(
                    "Vessel Visit Execution not found"
                );
            }

            if (vve.status !== "In Progress") {
                return Result.fail<IVVEDTO>(
                    "Only an in-progress VVE can be updated"
                );
            }

            const updateResult = vve.updateBerthAndDock(
                new Date(actualBerthTime),
                actualDockId,
                operatorId
            );

            if (updateResult.isFailure) {
                return Result.fail<IVVEDTO>(
                    (updateResult.errorValue() as any) || "Failed to update berth and dock"
                );
            }

            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to update berth and dock: ${error.message}`
            );
        }
    }

    // ========== US 4.1.9 - NOVOS MÉTODOS ==========

    public async startOperation(
        vveId: string,
        operationId: string,
        actualStartTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Promise<Result<IVVEDTO>> {
        try {
            const vve = await this.vveRepo.findByDomainId(vveId);

            if (!vve) {
                return Result.fail<IVVEDTO>("VVE not found");
            }

            const startResult = vve.startOperation(
                operationId,
                actualStartTime,
                operatorId,
                cranesUsed
            );

            if (startResult.isFailure) {
                return Result.fail<IVVEDTO>(startResult.errorValue());
            }

            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to start operation: ${error.message}`
            );
        }
    }

    public async completeOperation(
        vveId: string,
        operationId: string,
        actualEndTime: number,
        operatorId: string,
        cranesUsed?: number
    ): Promise<Result<IVVEDTO>> {
        try {
            const vve = await this.vveRepo.findByDomainId(vveId);

            if (!vve) {
                return Result.fail<IVVEDTO>("VVE not found");
            }

            const completeResult = vve.completeOperation(
                operationId,
                actualEndTime,
                operatorId,
                cranesUsed
            );

            if (completeResult.isFailure) {
                return Result.fail<IVVEDTO>(completeResult.errorValue());
            }

            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to complete operation: ${error.message}`
            );
        }
    }

    // US 4.1.11 - Mark VVE as completed
    public async completeVVE(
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
    ): Promise<Result<IVVEDTO>> {
        try {
            const vve = await this.vveRepo.findByDomainId(vveId);

            if (!vve) {
                return Result.fail<IVVEDTO>("VVE not found");
            }

            const markResult = vve.markAsCompleted(
                new Date(actualUnberthTime),
                new Date(actualPortDepartureTime),
                operatorId,
                metrics
            );

            if (markResult.isFailure) {
                return Result.fail<IVVEDTO>(markResult.errorValue());
            }

            // persist metrics on the entity if provided (markAsCompleted already sets it)
            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(VesselVisitExecutionMap.toDTO(vve));

        } catch (error: any) {
            return Result.fail<IVVEDTO>(`Failed to mark VVE completed: ${error.message}`);
        }
    }

    public async updateExecutedOperation(
        vveId: string,
        operationId: string,
        updates: {
            actualStartTime?: number;
            actualEndTime?: number;
            cranesUsed?: number;
        },
        operatorId: string
    ): Promise<Result<IVVEDTO>> {
        try {
            const vve = await this.vveRepo.findByDomainId(vveId);

            if (!vve) {
                return Result.fail<IVVEDTO>("VVE not found");
            }

            const updateResult = vve.updateExecutedOperation(
                operationId,
                updates,
                operatorId
            );

            if (updateResult.isFailure) {
                return Result.fail<IVVEDTO>(updateResult.errorValue());
            }

            await this.vveRepo.save(vve);

            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to update operation: ${error.message}`
            );
        }
    }
}