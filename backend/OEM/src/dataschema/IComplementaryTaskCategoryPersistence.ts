export interface IComplementaryTaskCategoryPersistence {
    domainId: string;        
    code: string;            
    name: string;           
    description: string;     
    defaultDuration?: string; 
    expectedImpact?: string;  
}