import mongoose from 'mongoose';
import { IVVEPersistence } from '../../dataschema/IVVEPersistence';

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

        creatorUserId: {
            type: String,
            required: true
        },

        status: {
            type: String,
            required: true,
            default: "In Progress"
        }
    },
    {
        timestamps: true 
    }
);

export default mongoose.model<IVVEPersistence & mongoose.Document>('VesselVisitExecution', VesselVisitExecutionSchema);