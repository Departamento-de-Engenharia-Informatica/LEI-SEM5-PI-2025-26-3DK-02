import expressLoader from './express';
import dependencyInjectorLoader from './dependencyInjector';
import mongooseLoader from './mongoose';
import Logger from './logger';

import config from '../../config';

export default async ({ expressApp }) => {
    const mongoConnection = await mongooseLoader();
    Logger.info('DB loaded and connected!');

    console.log('SCHEMAS:', Object.keys(config.schemas));
    console.log('REPOS:', Object.keys(config.repos));


    const userSchema = { name: 'userSchema', schema: '../persistence/schemas/userSchema' };
    const roleSchema = { name: 'roleSchema', schema: '../persistence/schemas/roleSchema' };
    const operationPlanSchema = { name: 'operationPlanSchema', schema: '../persistence/schemas/operationPlanSchema' };
    const vveSchema = { name: config.schemas.vve.name, schema: config.schemas.vve.schema };
    const incidentSchema = { name: config.schemas.incident.name, schema: config.schemas.incident.schema };
    const incidentTypeSchema = { name: config.schemas.incidentType.name, schema: config.schemas.incidentType.schema };
    const complementaryTaskCategorySchema = { name: config.schemas.complementaryTaskCategory.name, schema: config.schemas.complementaryTaskCategory.schema };
    const complementaryTaskSchema = { name: config.schemas.complementaryTask.name, schema: config.schemas.complementaryTask.schema };
    const privacyPolicySchema = { name: config.schemas.privacyPolicySchema.name, schema: config.schemas.privacyPolicySchema.schema };

    const roleController = { name: config.controllers.role.name, path: config.controllers.role.path };
    const operationPlanController = { name: config.controllers.operationPlan.name, path: config.controllers.operationPlan.path };
    const vveController = { name: config.controllers.vve.name, path: config.controllers.vve.path };
    const resourceSummaryController = { name: config.controllers.resourceSummary.name, path: config.controllers.resourceSummary.path };
    const incidentController = { name: config.controllers.incident.name, path: config.controllers.incident.path };
    const incidentTypeController = { name: config.controllers.incidentType.name, path: config.controllers.incidentType.path };
    const complementaryTaskCategoryController = { name: config.controllers.complementaryTaskCategory.name, path: config.controllers.complementaryTaskCategory.path };
    const complementaryTaskController = { name: config.controllers.complementaryTask.name, path: config.controllers.complementaryTask.path };
    const privacyPolicyController = { name: config.controllers.privacyPolicyController.name, path: config.controllers.privacyPolicyController.path };

    const roleRepo = { name: config.repos.role.name, path: config.repos.role.path };
    const userRepo = { name: config.repos.user.name, path: config.repos.user.path };
    const operationPlanRepo = { name: config.repos.operationPlan.name, path: config.repos.operationPlan.path };
    const vveRepo = { name: config.repos.vve.name, path: config.repos.vve.path };
    const resourceSummaryRepo = { name: config.repos.resourceSummary.name, path: config.repos.resourceSummary.path };
    const incidentRepo = { name: config.repos.incident.name, path: config.repos.incident.path };
    const incidentTypeRepo = { name: config.repos.incidentType.name, path: config.repos.incidentType.path };
    const complementaryTaskCategoryRepo = { name: config.repos.complementaryTaskCategory.name, path: config.repos.complementaryTaskCategory.path };
    const complementaryTaskRepo = { name: config.repos.complementaryTask.name, path: config.repos.complementaryTask.path };
    const privacyPolicyRepo = { name: config.repos.privacyPolicyRepo.name, path: config.repos.privacyPolicyRepo.path };

    const roleService = { name: config.services.role.name, path: config.services.role.path };
    const operationPlanService = { name: config.services.operationPlan.name, path: config.services.operationPlan.path };
    const vveService = { name: config.services.vve.name, path: config.services.vve.path };
    const resourceSummaryService = { name: config.services.resourceSummary.name, path: config.services.resourceSummary.path };
    const incidentService = { name: config.services.incident.name, path: config.services.incident.path };
    const incidentTypeService = { name: config.services.incidentType.name, path: config.services.incidentType.path };
    const complementaryTaskCategoryService = { name: config.services.complementaryTaskCategory.name, path: config.services.complementaryTaskCategory.path };
    const complementaryTaskService = { name: config.services.complementaryTask.name, path: config.services.complementaryTask.path };
    const privacyPolicyService = { name: config.services.privacyPolicy.name, path: config.services.privacyPolicy.path };

    await dependencyInjectorLoader({
        mongoConnection,
        schemas: [userSchema, roleSchema, operationPlanSchema, vveSchema, incidentSchema, incidentTypeSchema, complementaryTaskCategorySchema, complementaryTaskSchema, privacyPolicySchema],
        controllers: [roleController, operationPlanController, vveController, resourceSummaryController, incidentController, incidentTypeController, complementaryTaskCategoryController, complementaryTaskController, privacyPolicyController],
        repos: [roleRepo, userRepo, operationPlanRepo, vveRepo, resourceSummaryRepo, incidentRepo, incidentTypeRepo, complementaryTaskCategoryRepo, complementaryTaskRepo, privacyPolicyRepo],
        services: [roleService, operationPlanService, vveService, resourceSummaryService, incidentService, incidentTypeService, complementaryTaskCategoryService, complementaryTaskService, privacyPolicyService],
    });

    Logger.info(' Schemas, Controllers, Repositories, Services, etc. loaded');

    await expressLoader({ app: expressApp });
    Logger.info(' Express loaded');

    const swaggerLoader = require('./swagger').default;
    swaggerLoader({ app: expressApp });
};
