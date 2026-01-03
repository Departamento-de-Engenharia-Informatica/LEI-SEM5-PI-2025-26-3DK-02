import dotenv from 'dotenv';
import path from 'path';
import privacyPolicySchema from './src/persistence/schemas/privacyPolicySchema';

// Set the NODE_ENV to 'development' by default
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

const envFound = dotenv.config();
if (!envFound) {
    throw new Error("Couldn't find .env file ");
}

export default {
    /**
     * Your favorite port : optional change to 4000 by JRT
     */
    port: parseInt(process.env.PORT, 10) || 4000,

    /**
     * That long string from mlab
     */
    databaseURL: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/test',

    /**
     * Your secret sauce
     */
    jwtSecret: process.env.JWT_SECRET || 'my sakdfho2390asjod$%jl)!sdjas0i secret',

    /**
     * Used by winston logger
     */
    logs: {
        level: process.env.LOG_LEVEL || 'info',
    },

    

    /**
     * API configs
     */
    api: {
        prefix: '/api',
    },

    controllers: {
        role: {
            name: "RoleController",
            path: "../controllers/roleController"
        },
        operationPlan: {
            name: "OperationPlanController",
            path: "../controllers/operationPlanController"
        },
        vve: {
            name: "VesselVisitExecutionController",
            path: "../controllers/VesselVisitExecutionController"
        },
        resourceSummary: {
            name: "ResourceSummaryController",
            path: "../controllers/ResourceSummaryController"
        },
        incident: {
            name: "IncidentController",
            path: "../controllers/IncidentController"
        },
        incidentType: {
            name: "IncidentTypeController",
            path: "../controllers/incidentTypeController" 
        },
        complementaryTaskCategory: {
            name: "ComplementaryTaskCategoryController",
            path: "../controllers/complementaryTaskCategoryController"
        },
        complementaryTask: {
            name: "ComplementaryTaskController",
            path: "../controllers/complementaryTaskController"
        },
        privacyPolicyController: {
            name: "PrivacyPolicyController",    
            path: "../controllers/privacyPolicyController"
        }
    }, 

    schemas: {
        user: {
            name: "userSchema",
            schema: "../persistence/schemas/userSchema"
        },
        role: {
            name: "roleSchema",
            schema: "../persistence/schemas/roleSchema"
        },
        operationPlan: {
            name: "operationPlanSchema",
            schema: "../persistence/schemas/operationPlanSchema"
        },
        vve: {
            name: "vveSchema",
            schema: "../persistence/schemas/VesselVisitExecutionSchema"
        },
        incident: {
            name: "incidentSchema",
            schema: "../persistence/schemas/incidentSchema" 
        },
        incidentType: {
            name: "incidentTypeSchema",
            schema: "../persistence/schemas/incidentTypeSchema" 
        },
        complementaryTaskCategory: {
            name: "complementaryTaskCategorySchema",
            schema: "../persistence/schemas/complementaryTaskCategorySchema"
        },
        complementaryTask: {
            name: "complementaryTaskSchema",
            schema: "../persistence/schemas/complementaryTaskSchema"
        },
        privacyPolicySchema: {
            name: "privacyPolicySchema",
            schema: "../persistence/schemas/privacyPolicySchema"
        }  
    },

    repos: {
        role: {
            name: "RoleRepo",
            path: "../repos/roleRepo"
        },
        user: {
            name: "UserRepo",
            path: "../repos/userRepo"
        },
        operationPlan: {
            name: "OperationPlanRepo",
            path: "../repos/operationPlanRepo"
        },
        vve: {
            name: "VesselVisitExecutionRepo",
            path: "../repos/VesselVisitExecutionRepo"
        },
        resourceSummary: {
            name: "ResourceSummaryRepo",
            path: "../repos/resourceSummaryRepo"
        },
        incident: {
            name: "IncidentRepo",
            path: "../repos/incidentRepo"
        },
        incidentType: {
            name: "IncidentTypeRepo",
            path: "../repos/incidentTypeRepo"
        },
        complementaryTaskCategory: {
            name: "ComplementaryTaskCategoryRepo",
            path: "../repos/complementaryTaskCategoryRepo"
        },
        complementaryTask: {
            name: "ComplementaryTaskRepo",
            path: "../repos/complementaryTaskRepo"
        },
        privacyPolicyRepo: {
            name: "PrivacyPolicyRepo",
            path: "../repos/privacyPolicyRepo"
        }
    },

    services: {
        role: {
            name: "RoleService",
            path: "../services/roleService"
        },
        operationPlan: {
            name: "OperationPlanService",
            path: "../services/operationPlanService"
        },
        vve: {
            name: "VesselVisitExecutionService",
            path: "../services/VVEService"
        },
        resourceSummary: {
            name: "ResourceSummaryService",
            path: "../services/ResourceSummaryService"
        },
        incident: {
            name: "IncidentService",
            path: "../services/IncidentService" 
        },
        incidentType: {
            name: "IncidentTypeService",
            path: "../services/IncidentTypeService" 
        },
        complementaryTaskCategory: {
            name: "ComplementaryTaskCategoryService",
            path: "../services/ComplementaryTaskCategoryService"
        },
        complementaryTask: {
            name: "ComplementaryTaskService",
            path: "../services/ComplementaryTaskService"
        },
        privacyPolicy: {
            name: "PrivacyPolicyService",
            path: "../services/PrivacyPolicyService"
        }
    }
};