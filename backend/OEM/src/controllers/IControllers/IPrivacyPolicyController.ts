import { Request, Response, NextFunction } from "express";

export default interface IPrivacyPolicyController {

  /**
   * Publish a new privacy policy (admin only).
   */
  publishPolicy(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;

  /**
   * Get the current (latest) privacy policy.
   */
  getCurrentPolicy(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;

  /**
   * Get the full privacy policy history.
   */
  getPolicyHistory(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;

  /**
   * Get a specific privacy policy by version.
   */
  getPolicyByVersion(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | void>;
}
