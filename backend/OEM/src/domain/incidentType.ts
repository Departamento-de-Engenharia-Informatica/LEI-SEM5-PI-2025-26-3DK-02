// src/domain/incidentType.ts
import { AggregateRoot } from "../core/domain/AggregateRoot";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";
import { Result } from "../core/logic/Result";
import { IncidentTypeId } from "./incidentTypeId";
import IIncidentTypeDTO from "../dto/IIncidentTypeDTO";

export type SeverityLevel = "Minor" | "Major" | "Critical";

interface IncidentTypeProps {
    code: string;                    // T-INC001
    name: string;                    // Equipment Failure
    description: string;
    severity: SeverityLevel;
    parentTypeId?: string;           // null se é root, ID do parent se é child
    isActive: boolean;
    createdBy: string;
    createdAt: Date;
}

export class IncidentType extends AggregateRoot<IncidentTypeProps> {

    get id(): UniqueEntityID {
        return this._id;
    }

    get incidentTypeId(): IncidentTypeId {
        return new IncidentTypeId(this.id);
    }

    get code(): string {
        return this.props.code;
    }

    get name(): string {
        return this.props.name;
    }

    get description(): string {
        return this.props.description;
    }

    get severity(): SeverityLevel {
        return this.props.severity;
    }

    get parentTypeId(): string | undefined {
        return this.props.parentTypeId;
    }

    get isActive(): boolean {
        return this.props.isActive;
    }

    get createdBy(): string {
        return this.props.createdBy;
    }

    get createdAt(): Date {
        return this.props.createdAt;
    }

    // Verifica se é um tipo root (não tem parent)
    get isRootType(): boolean {
        return !this.props.parentTypeId;
    }

    private constructor(props: IncidentTypeProps, id?: UniqueEntityID) {
        super(props, id);
    }

    // Atualizar informações do tipo
    public update(updates: {
        name?: string;
        description?: string;
        severity?: SeverityLevel;
        isActive?: boolean;
    }): Result<void> {
        if (updates.name !== undefined) {
            if (updates.name.length === 0) {
                return Result.fail("Name cannot be empty");
            }
            this.props.name = updates.name;
        }

        if (updates.description !== undefined) {
            this.props.description = updates.description;
        }

        if (updates.severity !== undefined) {
            this.props.severity = updates.severity;
        }

        if (updates.isActive !== undefined) {
            this.props.isActive = updates.isActive;
        }

        return Result.ok();
    }

    // Desativar tipo (soft delete)
    public deactivate(): void {
        this.props.isActive = false;
    }

    // Ativar tipo
    public activate(): void {
        this.props.isActive = true;
    }

    public static create(
        dto: IIncidentTypeDTO,
        createdBy: string,
        id?: UniqueEntityID
    ): Result<IncidentType> {

        // Validação do código
        if (!dto.code || dto.code.length === 0) {
            return Result.fail<IncidentType>("Code is required");
        }

        // Validar formato do código (T-INC001)
        const codePattern = /^T-INC\d{3}$/;
        if (!codePattern.test(dto.code)) {
            return Result.fail<IncidentType>("Code must follow format T-INCxxx (e.g., T-INC001)");
        }

        // Validação do nome
        if (!dto.name || dto.name.length === 0) {
            return Result.fail<IncidentType>("Name is required");
        }

        // Validação da descrição
        if (!dto.description || dto.description.length === 0) {
            return Result.fail<IncidentType>("Description is required");
        }

        // Validação da severidade
        const validSeverities: SeverityLevel[] = ["Minor", "Major", "Critical"];
        if (!validSeverities.includes(dto.severity as SeverityLevel)) {
            return Result.fail<IncidentType>("Severity must be Minor, Major, or Critical");
        }

        const incidentType = new IncidentType(
            {
                code: dto.code,
                name: dto.name,
                description: dto.description,
                severity: dto.severity as SeverityLevel,
                parentTypeId: dto.parentTypeId,
                isActive: dto.isActive !== undefined ? dto.isActive : true,
                createdBy,
                createdAt: new Date()
            },
            id
        );

        return Result.ok<IncidentType>(incidentType);
    }
}