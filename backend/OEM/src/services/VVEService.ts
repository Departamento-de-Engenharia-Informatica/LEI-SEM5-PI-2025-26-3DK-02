import { Service, Inject } from "typedi";
import config from "../../config";
import { Result } from "../core/logic/Result";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

import IVVEService from "./IServices/IVVEService";
import IVVEDTO from "../dto/IVesselVisitExecutionDTO";

import { VesselVisitExecution } from "../domain/vesselVisitExecution";
import { VesselVisitExecutionMap } from "../mappers/VesselVisitExecutionMap";

import IVVERepo from "../services/IRepos/IVVERepo";
import IVVNRepo from "../services/IRepos/IVVERepo";

@Service()
export default class VesselVisitExecutionService implements IVVEService {

    constructor(
        @Inject(config.repos.vve.name) private vveRepo: IVVERepo,
        @Inject(config.repos.vvn.name) private vvnRepo: IVVNRepo
    ) {}

    public async createVVE(dto: IVVEDTO): Promise<Result<IVVEDTO>> {
        try {
            // 1. Validar se a VVN (referência) existe
            // Usamos findByDomainId ou findById conforme o teu repo
            const vvnExists = await this.vvnRepo.findByDomainId(dto.vvnId);
            if (!vvnExists) {
                return Result.fail<IVVEDTO>(`Vessel Visit Nomination with ID ${dto.vvnId} not found`);
            }

            // 2. Criar a Entidade de Domínio
            // Ao não passar um ID como segundo argumento, o UniqueEntityID gera um novo GUID automaticamente
            const vveOrError = VesselVisitExecution.create(dto);

            if (vveOrError.isFailure) {
                return Result.fail<IVVEDTO>(vveOrError.errorValue());
            }

            const vve = vveOrError.getValue();

            // 3. Persistir no repositório
            await this.vveRepo.save(vve);

            // 4. Retornar DTO via Mapper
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

    public async getVVEByVvnId(vvnId: string): Promise<Result<IVVEDTO>> {
        const vve = await this.vveRepo.findByVvnId(vvnId);
        if (!vve) {
            return Result.fail<IVVEDTO>(`No execution record found for VVN: ${vvnId}`);
        }
        return Result.ok(VesselVisitExecutionMap.toDTO(vve));
    }
}