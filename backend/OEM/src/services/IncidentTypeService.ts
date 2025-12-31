// src/services/incidentTypeService.ts
import { Service, Inject } from "typedi";
import config from "../../config";
import { Result } from "../core/logic/Result";
import IIncidentTypeService from "./IServices/IIncidentTypeService";
import IIncidentTypeDTO from "../dto/IIncidentTypeDTO";
import { IncidentType } from "../domain/incidentType";
import { IncidentTypeMap } from "../mappers/IncidentTypeMap";
import IIncidentTypeRepo from "./IRepos/IIncidentTypeRepo";
import { IncidentTypeId } from "../domain/incidentTypeId";
import { UniqueEntityID } from "../core/domain/UniqueEntityID"; 

@Service()
export default class IncidentTypeService implements IIncidentTypeService {

    constructor(
        @Inject(config.repos.incidentType.name)
        private incidentTypeRepo: IIncidentTypeRepo
    ) {}

    public async createIncidentType(
        dto: IIncidentTypeDTO,
        createdBy: string
    ): Promise<Result<IIncidentTypeDTO>> {
        try {
            // Validar se o código já existe
            const existingByCode = await this.incidentTypeRepo.findByCode(dto.code);
            if (existingByCode) {
                return Result.fail<IIncidentTypeDTO>(`Incident type with code ${dto.code} already exists`);
            }

            // Se tem parent, validar se o parent existe
            if (dto.parentTypeId) {
                const parent = await this.incidentTypeRepo.findById(
                    new IncidentTypeId(new UniqueEntityID(dto.parentTypeId)) 
                );
                if (!parent) {
                    return Result.fail<IIncidentTypeDTO>("Parent incident type not found");
                }
                if (!parent.isActive) {
                    return Result.fail<IIncidentTypeDTO>("Cannot create child of inactive parent type");
                }
            }

            const incidentTypeOrError = IncidentType.create(dto, createdBy);

            if (incidentTypeOrError.isFailure) {
                return Result.fail<IIncidentTypeDTO>(incidentTypeOrError.errorValue());
            }

            const incidentType = incidentTypeOrError.getValue();
            await this.incidentTypeRepo.save(incidentType);

            return Result.ok<IIncidentTypeDTO>(IncidentTypeMap.toDTO(incidentType));

        } catch (error) {
            return Result.fail<IIncidentTypeDTO>(`Failed to create incident type: ${error.message}`);
        }
    }

    public async updateIncidentType(
        id: string,
        updates: Partial<IIncidentTypeDTO>
    ): Promise<Result<IIncidentTypeDTO>> {
        try {
            const incidentType = await this.incidentTypeRepo.findById(
                new IncidentTypeId(new UniqueEntityID(id)) 
            );

            if (!incidentType) {
                return Result.fail<IIncidentTypeDTO>("Incident type not found");
            }

            const updateResult = incidentType.update({
                name: updates.name,
                description: updates.description,
                severity: updates.severity,
                isActive: updates.isActive
            });

            if (updateResult.isFailure) {
                return Result.fail<IIncidentTypeDTO>(updateResult.errorValue());
            }

            await this.incidentTypeRepo.save(incidentType);

            return Result.ok<IIncidentTypeDTO>(IncidentTypeMap.toDTO(incidentType));

        } catch (error) {
            return Result.fail<IIncidentTypeDTO>(`Failed to update incident type: ${error.message}`);
        }
    }

    public async getIncidentTypeById(id: string): Promise<Result<IIncidentTypeDTO>> {
        try {
            const incidentType = await this.incidentTypeRepo.findById(
                new IncidentTypeId(new UniqueEntityID(id)) // ← CORRIGIR
            );

            if (!incidentType) {
                return Result.fail<IIncidentTypeDTO>("Incident type not found");
            }

            return Result.ok<IIncidentTypeDTO>(IncidentTypeMap.toDTO(incidentType));

        } catch (error) {
            return Result.fail<IIncidentTypeDTO>(`Error fetching incident type: ${error.message}`);
        }
    }

    public async getAllIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>> {
        try {
            const incidentTypes = await this.incidentTypeRepo.findAll();
            const dtos = incidentTypes.map(IncidentTypeMap.toDTO);
            return Result.ok<IIncidentTypeDTO[]>(dtos);

        } catch (error) {
            return Result.fail<IIncidentTypeDTO[]>(`Error fetching incident types: ${error.message}`);
        }
    }

    public async getIncidentTypesByParent(parentId: string): Promise<Result<IIncidentTypeDTO[]>> {
        try {
            const incidentTypes = await this.incidentTypeRepo.findByParentId(parentId);
            const dtos = incidentTypes.map(IncidentTypeMap.toDTO);
            return Result.ok<IIncidentTypeDTO[]>(dtos);

        } catch (error) {
            return Result.fail<IIncidentTypeDTO[]>(`Error fetching child types: ${error.message}`);
        }
    }

    public async getRootIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>> {
        try {
            const incidentTypes = await this.incidentTypeRepo.findRootTypes();
            const dtos = incidentTypes.map(IncidentTypeMap.toDTO);
            return Result.ok<IIncidentTypeDTO[]>(dtos);

        } catch (error) {
            return Result.fail<IIncidentTypeDTO[]>(`Error fetching root types: ${error.message}`);
        }
    }

    public async getHierarchy(): Promise<Result<any>> {
        try {
            const rootTypes = await this.incidentTypeRepo.findRootTypes();

            const buildTree = async (type: IncidentType): Promise<any> => {
                const children = await this.incidentTypeRepo.findByParentId(type.id.toString());
                const childTrees = await Promise.all(children.map(buildTree));

                return {
                    ...IncidentTypeMap.toDTO(type),
                    children: childTrees
                };
            };

            const hierarchy = await Promise.all(rootTypes.map(buildTree));

            // Retorna array vazio se não houver root types
            return Result.ok(hierarchy);

        } catch (error) {
            return Result.fail(`Error building hierarchy: ${error.message}`);
        }
    }




    public async deactivateIncidentType(id: string): Promise<Result<void>> {
        try {
            const incidentType = await this.incidentTypeRepo.findById(
                new IncidentTypeId(new UniqueEntityID(id)) // ← CORRIGIR
            );

            if (!incidentType) {
                return Result.fail<void>("Incident type not found");
            }

            // Verificar se tem filhos ativos
            const children = await this.incidentTypeRepo.findByParentId(id);
            if (children.length > 0) {
                return Result.fail<void>("Cannot deactivate type with active children");
            }

            incidentType.deactivate();
            await this.incidentTypeRepo.save(incidentType);

            return Result.ok<void>();

        } catch (error) {
            return Result.fail<void>(`Failed to deactivate incident type: ${error.message}`);
        }
    }
}