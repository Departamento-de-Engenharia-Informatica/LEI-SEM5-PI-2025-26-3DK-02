import { Mapper } from "../core/infra/Mapper";

import { PrivacyPolicy } from "../domain/privacyPolicy";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

import IPrivacyPolicyDTO from "../dto/IPrivacyPolicyDTO";
import { IPrivacyPolicyPersistence } from "../dataschema/IPrivacyPolicyPersistence";

export class PrivacyPolicyMap extends Mapper<PrivacyPolicy> {

  /* ===================== TO DTO ===================== */

  public static toDTO(policy: PrivacyPolicy): IPrivacyPolicyDTO {
    return {
      domainId: policy.id.toString(),
      version: policy.version,
      content: policy.content,
      createdAt: policy.createdAt,
      createdBy: policy.createdBy
    };
  }

  /* ===================== TO DOMAIN ===================== */

    public static toDomain(raw: IPrivacyPolicyPersistence): PrivacyPolicy {
        const policyOrError = PrivacyPolicy.create(
        raw.version,
        raw.content,
        raw.createdBy
        );
        if (policyOrError.isFailure) {
            throw new Error(policyOrError.errorValue().toString());
        }

        const policy = policyOrError.getValue();

        // restore identity (important)
        (policy as any)._id = new UniqueEntityID(raw.domainId);

        return policy;
    }


  /* ===================== TO PERSISTENCE ===================== */

  public static toPersistence(policy: PrivacyPolicy): IPrivacyPolicyPersistence {
    return {
      domainId: policy.id.toString(),
      version: policy.version,
      content: policy.content,
      createdAt: policy.createdAt,
      createdBy: policy.createdBy
    };
  }
}
