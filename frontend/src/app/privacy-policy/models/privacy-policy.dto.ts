export interface PrivacyPolicyDTO {
  domainId: string;
  version: number;
  content: string;
  createdAt: string;   // Date comes as ISO string over HTTP
  createdBy: string;
}
