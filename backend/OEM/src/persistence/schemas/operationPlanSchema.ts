import mongoose from 'mongoose';
import { IOperationPlanPersistence } from '../../dataschema/IOperationPlanPersistence';

const DockPlanSchema = new mongoose.Schema(
  {
    dockId: {
      type: String,
      required: true,
    },

    craneMode: {
      type: String,
      enum: ['SINGLE', 'MULTI'],
      required: true,
    },

    vesselSequence: [
      {
        vesselId: { type: String, required: true },
        plannedStart: { type: Date, required: true },
        plannedEnd: { type: Date, required: true },
      },
    ],
  },
  { _id: false }
);

const OperationPlanSchema = new mongoose.Schema(
  {
    vvnId: {
      type: String,
      required: true,
      index: true,
    },

    targetDay: {
      type: Date,
      required: true,
      index: true,
    },

    algorithmUsed: {
      type: String,
      enum: ['EXHAUSTIVE', 'HEURISTIC', 'GENETIC'],
      required: true,
    },

    totalDelay: {
      type: Number,
      required: true,
    },

    computationTimeMs: {
      type: Number,
      required: true,
    },

    dockPlans: {
      type: [DockPlanSchema],
      required: true,
    },

    status: {
      type: String,
      enum: ['DRAFT', 'CONFIRMED', 'CANCELLED'],
      default: 'DRAFT',
    },

    createdBy: {
      type: String, // userId from IAM
      required: true,
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
);

export default mongoose.model<
  IOperationPlanPersistence & mongoose.Document
>('OperationPlan', OperationPlanSchema);
