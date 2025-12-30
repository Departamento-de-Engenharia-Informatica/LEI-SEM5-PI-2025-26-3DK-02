// src/infra/persistence/schemas/IncidentSchema.ts
import mongoose from 'mongoose';
import { IIncidentPersistence } from '../../dataschema/IIncidentPersinstence';

const IncidentSchema = new mongoose.Schema(
    {
        domainId: {
            type: String,
            unique: true,
            required: true,
            index: true
        },

        incidentTypeId: {
            type: String,
            required: true,
            index: true
        },

        description: {
            type: String,
            required: true
        },

        severity: {
            type: String,
            enum: ['minor', 'major', 'critical'],
            required: true,
            index: true
        },

        status: {
            type: String,
            enum: ['active', 'resolved'],
            required: true,
            default: 'active',
            index: true
        },

        startTime: {
            type: Date,
            required: true,
            index: true
        },

        endTime: {
            type: Date,
            required: false
        },

        durationMinutes: {
            type: Number,
            required: false
        },

        responsibleUserId: {
            type: String,
            required: true
        },

        affectedVVEIds: {
            type: [String], 
            required: false,
            default: [],
            index: true
        }
    },
    {
        timestamps: true 
    }
);

IncidentSchema.index({ startTime: 1, status: 1 });

export default mongoose.model<IIncidentPersistence & mongoose.Document>('Incident', IncidentSchema);