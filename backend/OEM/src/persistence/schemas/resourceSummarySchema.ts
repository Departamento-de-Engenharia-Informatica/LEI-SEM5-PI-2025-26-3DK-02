/*import mongoose from 'mongoose';
import { IResourceSummaryPersistence } from '../../dataschema/IResourceSummaryPersistence';

const ResourceUsageSchema = new mongoose.Schema(
    {
        resourceId: { type: String, required: true },
        resourceName: { type: String, required: true },
        hoursUsed: { type: Number, required: true },
        cost: { type: Number, required: false }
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

const ResourceSummarySchema = new mongoose.Schema(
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
        totalResourcesUsed: {
            type: Number,
            required: true
        },
        createdBy: {
            type: String,
            required: true
        },
        resources: {
            type: [ResourceUsageSchema],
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

export default mongoose.model<IResourceSummaryPersistence>('ResourceSummary', ResourceSummarySchema);
*/