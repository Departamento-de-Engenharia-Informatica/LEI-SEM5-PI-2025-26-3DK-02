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

const AuditLogSchema = new mongoose.Schema(
    {
        timestamp: { type: Number, required: true },
        updatedBy: { type: String, required: true },
        changeReason: { type: String, required: true },
        fieldsChanged: { type: [String], required: true }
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
        vvnId: {
            type: String,
            required: true,
            index: true,
            unique: true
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
        },

        auditLogs: {
            type: [AuditLogSchema],
            required: false,
            default: []
        }
    },
    {
        timestamps: true
    }
);
export default mongoose.model<IOperationPlanPersistence & mongoose.Document>('OperationPlan', OperationPlanSchema);