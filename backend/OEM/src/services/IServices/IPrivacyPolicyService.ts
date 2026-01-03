import { Result } from "../../core/logic/Result";
import { PrivacyPolicy } from "../../domain/privacyPolicy";
import IPrivacyPolicyDTO from "../../dto/IPrivacyPolicyDTO";

export interface IPrivacyPolicyService {

  /**
   * Publish a new privacy policy (creates a new version).
   */
  publishPolicy(
    content: string,
    createdBy: string
  ): Promise<Result<IPrivacyPolicyDTO>>;

  /**
   * Get the current (latest) privacy policy.
   */
  getCurrentPolicy(): Promise<Result<IPrivacyPolicyDTO | null>>;

  /**
   * Get the full privacy policy history.
   */
  getPolicyHistory(): Promise<Result<IPrivacyPolicyDTO[]>>;

  /**
   * Get a specific privacy policy by version.
   */
  getPolicyByVersion(version: number): Promise<Result<IPrivacyPolicyDTO | null>>;
}
