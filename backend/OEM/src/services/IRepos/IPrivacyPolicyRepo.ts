import { Repo } from "../../core/infra/Repo";
import { PrivacyPolicy } from "../../domain/privacyPolicy";

export interface IPrivacyPolicyRepo extends Repo<PrivacyPolicy> {

  save(policy: PrivacyPolicy): Promise<PrivacyPolicy>;

  findById(domainId: string): Promise<PrivacyPolicy | null>;

  findByVersion(version: number): Promise<PrivacyPolicy | null>;

  findCurrent(): Promise<PrivacyPolicy | null>;

  findAll(): Promise<PrivacyPolicy[]>;

  existsByVersion(version: number): Promise<boolean>;
}
