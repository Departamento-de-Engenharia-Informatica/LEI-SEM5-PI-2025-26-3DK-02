import { Result } from "../../core/logic/Result";
import IVVEDTO from "../../dto/IVesselVisitExecutionDTO";

export default interface IVVEService {
    // Método principal para criar o registo de execução (chegada)
    createVVE(vveDTO: IVVEDTO): Promise<Result<IVVEDTO>>;

    // Útil para a SPA verificar se já existe uma execução
    getVVEByVvnId(vvnId: string): Promise<Result<IVVEDTO[]>>;
    
    getAllVves(): Promise<Result<IVVEDTO[]>>;
}