import { Service, Inject } from "typedi";
import config from "../../config";

import { Result } from "../core/logic/Result";
import { PrivacyPolicy } from "../domain/privacyPolicy";
import { PrivacyPolicyMap } from "../mappers/PrivacyPolicyMap";

import { IPrivacyPolicyRepo } from "./IRepos/IPrivacyPolicyRepo";
import IPrivacyPolicyDTO from "../dto/IPrivacyPolicyDTO";
import { IPrivacyPolicyService } from "./IServices/IPrivacyPolicyService";

@Service()
export default class PrivacyPolicyService implements IPrivacyPolicyService {

  constructor(
    @Inject(config.repos.privacyPolicyRepo.name)
    private privacyPolicyRepo: IPrivacyPolicyRepo
  ) {}

  /* ===================== PUBLISH ===================== */

  public async publishPolicy(
    content: string,
    createdBy: string
  ): Promise<Result<IPrivacyPolicyDTO>> {

    try {
      if (!content || content.trim().length === 0) {
        return Result.fail("Privacy policy content is required");
      }

      // determine next version
      const current = await this.privacyPolicyRepo.findCurrent();
      const nextVersion = current ? current.version + 1 : 1;

      const policyOrError = PrivacyPolicy.create(
        nextVersion,
        content,
        createdBy
      );

      if (policyOrError.isFailure) {
        return Result.fail(policyOrError.errorValue());
      }

      const policy = policyOrError.getValue();
      await this.privacyPolicyRepo.save(policy);

      return Result.ok(PrivacyPolicyMap.toDTO(policy));

    } catch (error: any) {
      return Result.fail(`Failed to publish privacy policy: ${error.message}`);
    }
  }

  /* ===================== READ ===================== */

  public async getCurrentPolicy(): Promise<Result<IPrivacyPolicyDTO | null>> {
    try {
      const policy = await this.privacyPolicyRepo.findCurrent();
      return Result.ok(policy ? PrivacyPolicyMap.toDTO(policy) : null);
    } catch (error: any) {
      return Result.fail(`Failed to fetch current privacy policy: ${error.message}`);
    }
  }

  public async getPolicyHistory(): Promise<Result<IPrivacyPolicyDTO[]>> {
    try {
      const policies = await this.privacyPolicyRepo.findAll();
      return Result.ok(policies.map(PrivacyPolicyMap.toDTO));
    } catch (error: any) {
      return Result.fail(`Failed to fetch privacy policy history: ${error.message}`);
    }
  }

  public async getPolicyByVersion(
    version: number
  ): Promise<Result<IPrivacyPolicyDTO | null>> {

    try {
      if (!version || version <= 0) {
        return Result.fail("Invalid privacy policy version");
      }

      const policy = await this.privacyPolicyRepo.findByVersion(version);
      return Result.ok(policy ? PrivacyPolicyMap.toDTO(policy) : null);

    } catch (error: any) {
      return Result.fail(`Failed to fetch privacy policy version: ${error.message}`);
    }
  }
}
