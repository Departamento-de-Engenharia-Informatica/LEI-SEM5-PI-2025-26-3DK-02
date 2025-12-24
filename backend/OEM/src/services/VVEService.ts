import { Service, Inject } from "typedi";
import config from "../../config";
import { Result } from "../core/logic/Result";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

import IVVEService from "./IServices/IVVEService";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import { VesselVisitExecutionMap } from "../mappers/VesselVisitExecutionMap";

import IVVERepo from "../services/IRepos/IVVERepo";

@Service()
export default class VesselVisitExecutionService implements IVVEService {

    constructor(
        @Inject(config.repos.vve.name) private vveRepo: IVVERepo,
    ) {}

    public async createVVE(dto: IVVEDTO): Promise<Result<IVVEDTO>> {
        try {

            // 1. Criar a Entidade de Domínio
            const vveOrError = VesselVisitExecution.create(dto);

            if (vveOrError.isFailure) {
                return Result.fail<IVVEDTO>(vveOrError.errorValue());
            }

            const vve = vveOrError.getValue();

            // 2. Persistir no repositório
            await this.vveRepo.save(vve);

            // 3. Retornar DTO via Mapper
            const vveDTO = VesselVisitExecutionMap.toDTO(vve);
            return Result.ok<IVVEDTO>(vveDTO);

        } catch (error) {
            return Result.fail<IVVEDTO>(`Failed to create VVE: ${error.message}`);
        }
    }

    public async getAllVves(): Promise<Result<IVVEDTO[]>> {
        const vves = await this.vveRepo.findAll();
        return Result.ok(vves.map(VesselVisitExecutionMap.toDTO));
    }

    public async getVVEByVvnId(vvnId: string): Promise<Result<IVVEDTO[]>> {
        const vves = await this.vveRepo.findByVvnId(vvnId);

        if (!vves || vves.length === 0) {
            return Result.fail<IVVEDTO[]>(`No execution records found for VVN: ${vvnId}`);
        }

        // Converte cada entidade para DTO
        const vveDTOs = vves.map(VesselVisitExecutionMap.toDTO);

        return Result.ok<IVVEDTO[]>(vveDTOs);
    }

}