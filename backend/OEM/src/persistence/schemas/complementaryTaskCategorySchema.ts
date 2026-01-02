import mongoose from 'mongoose';
import { IComplementaryTaskCategoryPersistence } from '../../dataschema/IComplementaryTaskCategoryPersistence';

const ComplementaryTaskCategorySchema = new mongoose.Schema(
    {
        // ID de domínio gerado pela aplicação
        domainId: {
            type: String,
            unique: true,
            index: true,
            required: true,
        },

        // Código da categoria - Deve ser único para o negócio
        code: {
            type: String,
            unique: true,
            index: true,
            required: true,
        },

        // Nome da categoria 
        name: {
            type: String,
            required: true,
        },

        // Descrição detalhada da tarefa
        description: {
            type: String,
            required: true,
        },

        // Duração padrão 
        defaultDuration: {
            type: String,
            required: false,
        },

        // Impacto esperado 
        expectedImpact: {
            type: String,
            required: false,
        },
    },
    {
        timestamps: true
    }
);

export default mongoose.model<IComplementaryTaskCategoryPersistence & mongoose.Document>(
    'ComplementaryTaskCategory',
    ComplementaryTaskCategorySchema
);