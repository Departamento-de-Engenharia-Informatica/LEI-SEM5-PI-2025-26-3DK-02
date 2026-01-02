// MAIN DTO RETURNED BY BACKEND
export interface ComplementaryTaskCategoryDto {
  id: string;
  code: string;
  name: string;
  description: string;
  defaultDuration?: string;
  expectedImpact?: string;
}

// CREATE DTO
export interface CreatingComplementaryTaskCategoryDTO {
  code: string;
  name: string;
  description: string;
  defaultDuration?: string;
  expectedImpact?: string;
}
