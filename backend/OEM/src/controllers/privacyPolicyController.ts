import { Request, Response, NextFunction } from "express";
import { Service, Inject } from "typedi";
import config from "../../config";

import IPrivacyPolicyController from "./IControllers/IPrivacyPolicyController";
import { IPrivacyPolicyService } from "../services/IServices/IPrivacyPolicyService";

@Service()
export default class PrivacyPolicyController implements IPrivacyPolicyController {

  constructor(
    @Inject(config.services.privacyPolicy.name)
    private privacyPolicyService: IPrivacyPolicyService
  ) {}

  /* ===================== PUBLISH ===================== */

  public async publishPolicy(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const { content, createdBy } = req.body;

      const result = await this.privacyPolicyService.publishPolicy(
        content,
        createdBy
      );

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      return res.status(201).json(result.getValue());

    } catch (error) {
      return next(error);
    }
  }

  /* ===================== GET CURRENT ===================== */

  public async getCurrentPolicy(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const result = await this.privacyPolicyService.getCurrentPolicy();

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      return res.status(200).json(result.getValue());

    } catch (error) {
      return next(error);
    }
  }

  /* ===================== GET HISTORY ===================== */

  public async getPolicyHistory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const result = await this.privacyPolicyService.getPolicyHistory();

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      return res.status(200).json(result.getValue());

    } catch (error) {
      return next(error);
    }
  }

  /* ===================== GET BY VERSION ===================== */

  public async getPolicyByVersion(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void> {
    try {
      const version = Number(req.params.version);

      const result =
        await this.privacyPolicyService.getPolicyByVersion(version);

      if (result.isFailure) {
        return res.status(400).json({ error: result.errorValue() });
      }

      const policy = result.getValue();

      if (!policy) {
        return res.status(404).json({ error: "Privacy policy not found" });
      }

      return res.status(200).json(policy);

    } catch (error) {
      return next(error);
    }
  }
}
