import mongoose from 'mongoose';
import { IVVEPersistence } from '../../dataschema/IVVEPersistence';

// Schema para ExecutedOperation
const ExecutedOperationSchema = new mongoose.Schema(
    {
        domainId: { type: String, required: true },
        plannedOperationId: { type: String, required: true },
        dock: { type: String, required: true },
        vesselName: { type: String, required: true },
        plannedStartTime: { type: Number, required: true },
        plannedEndTime: { type: Number, required: true },
        actualStartTime: { type: Number, required: false },
        actualEndTime: { type: Number, required: false },
        cranesUsed: { type: Number, required: true },
        status: {
            type: String,
            enum: ["planned", "started", "completed", "delayed"],
            required: true,
            default: "planned"
        },
        executedBy: { type: String, required: false },
        timestamp: { type: Date, required: true, default: Date.now }
    },
    { _id: false }
);

const VesselVisitExecutionSchema = new mongoose.Schema(
    {
        domainId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },

        vvnId: {
            type: String,
            required: true,
            index: true,
            unique: false
        },

        vesselIdentifier: {
            type: String,
            required: true
        },

        actualArrivalTime: {
            type: Date,
            required: true
        },

        
        plannedDockId: {
            type: String,
            required: false,
            default: 'UNKNOWN'
        },

        actualBerthTime: {
            type: Date,
            required: false
        },

        actualDockId: {
            type: String,
            required: false
        },

        creatorUserId: {
            type: String,
            required: true
        },

        status: {
            type: String,
            required: true,
            default: "In Progress"
        },

        executedOperations: {
            type: [ExecutedOperationSchema],
            required: false,
            default: []
        },

        // 🔹 ADDED (4.1.8)
        auditLogs: {
            type: [
                {
                    timestamp: { type: Number, required: true },
                    updatedBy: { type: String, required: true },
                    field: { type: String, required: true },
                    oldValue: { type: mongoose.Schema.Types.Mixed },
                    newValue: { type: mongoose.Schema.Types.Mixed }
                }
            ],
            required: false,
            default: []
        },

        notes: {
            type: [String],
            required: false,
            default: []
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model<IVVEPersistence & mongoose.Document>('VesselVisitExecution', VesselVisitExecutionSchema);