export default interface IComplementaryTaskCategoryDTO {
    id?: string;
    code: string;
    name: string;
    description: string;
    defaultDuration?: string; 
    expectedImpact?: string;   
}