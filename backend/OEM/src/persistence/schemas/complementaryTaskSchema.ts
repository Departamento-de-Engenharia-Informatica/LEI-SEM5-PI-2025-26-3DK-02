import mongoose from 'mongoose';
import { IComplementaryTaskPersistence } from '../../dataschema/IComplementaryTaskPersistence';

const ComplementaryTaskSchema = new mongoose.Schema(
    {
        domainId: { type: String, unique: true, index: true, required: true },
        vesselVisitId: { type: String, required: true, index: true },
        categoryId: { type: String, required: true },
        title: { type: String, required: true },
        description: { type: String, required: false },
        startTime: { type: String, required: true },
        endTime: { type: String, required: false },
        runsInParallel: { type: Boolean, required: true },
    },
    {
        timestamps: true
    }
);

export default mongoose.model<IComplementaryTaskPersistence & mongoose.Document>(
    'ComplementaryTask',
    ComplementaryTaskSchema
);

