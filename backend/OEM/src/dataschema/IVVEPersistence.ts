
import {IExecutedOperationPersistence} from "./IExecutedOperationPersistence"; 

export interface IVVEPersistence {
    domainId: string;           
    vvnId: string;              
    vesselIdentifier: string;
    actualArrivalTime: Date;    
    creatorUserId: string;
    status: string;    
    executedOperations: IExecutedOperationPersistence[];
}