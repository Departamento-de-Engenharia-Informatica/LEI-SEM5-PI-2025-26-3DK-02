import { Request, Response } from "express";
import { ResourceUtilizationService } from "../services/ResourceUtilizationService";

export class ResourceUtilizationController {

    constructor(
        private service: ResourceUtilizationService
    ) {}

    async getUtilization(req: Request, res: Response) {
        const { resourceType, resourceId, startDate, endDate } = req.query;

        const result = await this.service.getUtilization(
            resourceType as 'DOCK' | 'CRANE',
            resourceId as string,
            startDate as string,
            endDate as string
        );

        return res.json(result);
    }
}
