import { Service, Inject } from "typedi";
import mongoose from "mongoose";
import config from "../../config";

import { IPrivacyPolicyRepo } from "../services/IRepos/IPrivacyPolicyRepo";
import { PrivacyPolicy } from "../domain/privacyPolicy";
import { PrivacyPolicyMap } from "../mappers/PrivacyPolicyMap";
import { IPrivacyPolicyPersistence } from "../dataschema/IPrivacyPolicyPersistence";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

@Service()
export default class PrivacyPolicyRepo implements IPrivacyPolicyRepo {

  constructor(
    @Inject(config.schemas.privacyPolicySchema.name)
    private privacyPolicySchema: mongoose.Model<
      IPrivacyPolicyPersistence & mongoose.Document
    >
  ) {}

  /* ===================== SAVE ===================== */

  public async save(policy: PrivacyPolicy): Promise<PrivacyPolicy> {
    const query = { domainId: policy.id.toString() };
    const existing = await this.privacyPolicySchema.findOne(query);

    const persistence = PrivacyPolicyMap.toPersistence(policy);

    if (!existing) {
      const created = await this.privacyPolicySchema.create(persistence);
      return PrivacyPolicyMap.toDomain(created);
    }

    await this.privacyPolicySchema.updateOne(query, persistence);
    return policy;
  }

  /* ===================== FIND ===================== */

  public async findById(domainId: string): Promise<PrivacyPolicy | null> {
    const record = await this.privacyPolicySchema.findOne({ domainId });
    return record ? PrivacyPolicyMap.toDomain(record) : null;
  }

  public async findByVersion(version: number): Promise<PrivacyPolicy | null> {
    const record = await this.privacyPolicySchema.findOne({ version });
    return record ? PrivacyPolicyMap.toDomain(record) : null;
  }

  public async findCurrent(): Promise<PrivacyPolicy | null> {
    const record = await this.privacyPolicySchema
      .findOne()
      .sort({ version: -1 });

    return record ? PrivacyPolicyMap.toDomain(record) : null;
  }

  public async findAll(): Promise<PrivacyPolicy[]> {
    const records = await this.privacyPolicySchema
      .find()
      .sort({ version: -1 });

    return records.map(PrivacyPolicyMap.toDomain);
  }

  /* ===================== EXISTS ===================== */

  public async exists(policy: PrivacyPolicy): Promise<boolean> {
    const record = await this.privacyPolicySchema.findOne({
      domainId: policy.id.toString()
    });
    return !!record;
  }

  public async existsByVersion(version: number): Promise<boolean> {
    const record = await this.privacyPolicySchema.findOne({ version });
    return !!record;
  }
}
