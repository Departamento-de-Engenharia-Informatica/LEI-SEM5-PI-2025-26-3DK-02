import { Result } from "../../core/logic/Result";
import IVVEDTO from "../../dto/IVesselVisitExecutionDTO";

export default interface IVVEService {

    createVVE(vveDTO: IVVEDTO): Promise<Result<IVVEDTO>>;
    getVVEByVvnId(vvnId: string): Promise<Result<IVVEDTO[]>>;
    getAllVves(): Promise<Result<IVVEDTO[]>>;

    updateVVE(
        vveDTO: IVVEDTO,
        operatorId: string
    ): Promise<Result<IVVEDTO>>;

    updateBerthAndDock(
        vveId: string,
        actualBerthTime: string,
        actualDockId: string,
        operatorId: string
    ): Promise<Result<IVVEDTO>>;
}
