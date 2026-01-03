export interface IPrivacyPolicyPersistence {
  domainId: string;
  version: number;
  content: string;
  createdAt: Date;
  createdBy: string;
}
