import mongoose from 'mongoose';
import { IOperationPlanPersistence } from '../../dataschema/IOperationPlanPersistence';

const OperationSchema = new mongoose.Schema(
  {
    dock: { type: String, required: true },
    vesselName: { type: String, required: true },
    startTime: { type: Number, required: true },
    endTime: { type: Number, required: true },
    cranesUsed: { type: Number, required: false }
  },
  { _id: false }
);

const OperationPlanSchema = new mongoose.Schema(
  {
    domainId: {
      type: String,
      required: true,
      index: true
    },

    date: {
      type: String,
      required: true
    },

    algorithm: {
      type: String,
      required: true
    },

    totalDelay: {
      type: Number,
      required: true
    },

    createdBy: {
      type: String,
      required: true
    },

    operations: {
      type: [OperationSchema],
      required: true
    }
  },
  {
    timestamps: true
  }
);

// unicidade controlada
OperationPlanSchema.index({ domainId: 1 }, { unique: true });

export default mongoose.model<
  IOperationPlanPersistence & mongoose.Document
>('OperationPlan', OperationPlanSchema);
