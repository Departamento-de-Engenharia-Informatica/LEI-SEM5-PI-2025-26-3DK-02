import mongoose from 'mongoose';
import { IPrivacyPolicyPersistence } from '../../dataschema/IPrivacyPolicyPersistence';

const PrivacyPolicySchema = new mongoose.Schema(
  {
    domainId: {
      type: String,
      required: true,
      index: true,
      unique: true
    },

    version: {
      type: Number,
      required: true,
      index: true
    },

    content: {
      type: String,
      required: true
    },

    createdBy: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true // creates createdAt / updatedAt automatically
  }
);

export default mongoose.model<IPrivacyPolicyPersistence & mongoose.Document>(
  'PrivacyPolicy',
  PrivacyPolicySchema
);
