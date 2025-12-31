// src/persistence/schemas/incidentTypeSchema.ts
import mongoose from 'mongoose';
import { IIncidentTypePersistence } from '../../dataschema/IIncidentTypePersistence';

const IncidentTypeSchema = new mongoose.Schema(
    {
        domainId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },

        code: {
            type: String,
            required: true,
            unique: true,
            match: /^T-INC\d{3}$/,  // Validação do formato
            index: true
        },

        name: {
            type: String,
            required: true
        },

        description: {
            type: String,
            required: true
        },

        severity: {
            type: String,
            enum: ["Minor", "Major", "Critical"],
            required: true
        },

        parentTypeId: {
            type: String,
            required: false,
            default: null,
            index: true  // Para queries hierárquicas rápidas
        },

        isActive: {
            type: Boolean,
            required: true,
            default: true
        },

        createdBy: {
            type: String,
            required: true
        },

        createdAt: {
            type: Date,
            required: true,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Índices compostos para queries hierárquicas
IncidentTypeSchema.index({ parentTypeId: 1, isActive: 1 });
IncidentTypeSchema.index({ code: 1 }, { unique: true });

export default mongoose.model<IIncidentTypePersistence & mongoose.Document>(
    'IncidentType',
    IncidentTypeSchema
);