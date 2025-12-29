import IExecutedOperationDTO from "./IExecutedOperationDTO";
export default interface IVVEDTO {
    domainId?: string;          
    vvnId: string;              
    vesselIdentifier: string;   
    actualArrivalTime: string;  
    creatorUserId: string;      
    status?: string;       
    executedOperations?: IExecutedOperationDTO[];
}