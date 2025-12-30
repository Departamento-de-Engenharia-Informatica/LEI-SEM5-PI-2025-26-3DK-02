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

    /* ======================================================
       CREATE VVE
       ====================================================== */
    public async createVVE(dto: IVVEDTO): Promise<Result<IVVEDTO>> {
        try {

            // 🔹 plannedDockId MUST come from API (planning backend)
            if (!dto.plannedDockId) {
                return Result.fail<IVVEDTO>(
                    "Planned dock ID must be provided"
                );
            }

            // 1. Create domain entity
            const vveOrError = VesselVisitExecution.create(dto);

            if (vveOrError.isFailure) {
                return Result.fail<IVVEDTO>(vveOrError.errorValue());
            }

            const vve = vveOrError.getValue();

            // 2. Persist
            await this.vveRepo.save(vve);

            // 3. Return DTO
            return Result.ok<IVVEDTO>(
                VesselVisitExecutionMap.toDTO(vve)
            );

        } catch (error: any) {
            return Result.fail<IVVEDTO>(
                `Failed to create VVE: ${error.message}`
            );
        }
    }

    /* ======================================================
       READ
       ====================================================== */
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

    /* ======================================================
       UPDATE EXECUTED OPERATIONS (EXISTING)
       ====================================================== */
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
                            updateResult.errorValue()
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

    //4.1.8 — UPDATE BERTH TIME & DOCK USED
       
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
                    updateResult.errorValue()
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
}
