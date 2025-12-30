// src/dto/IIncidentDTO.ts

export default interface IIncidentDTO {
    domainId?: string;               
    incidentTypeId: string;          
    description: string;             
    severity: string;                
    status: string;                  
    startTime: string;               
    endTime?: string;                
    durationMinutes?: number;        
    responsibleUserId: string;       
    affectedVVEIds: string[];        
}