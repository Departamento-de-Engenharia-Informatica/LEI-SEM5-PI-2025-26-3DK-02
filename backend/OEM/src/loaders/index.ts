import expressLoader from './express';
import dependencyInjectorLoader from './dependencyInjector';
import mongooseLoader from './mongoose';
import Logger from './logger';

import config from '../../config';

export default async ({ expressApp }) => {
  const mongoConnection = await mongooseLoader();
  Logger.info('✌️ DB loaded and connected!');

  const userSchema = {
    // compare with the approach followed in repos and services
    name: 'userSchema',
    schema: '../persistence/schemas/userSchema',
  };

  const roleSchema = {
    // compare with the approach followed in repos and services
    name: 'roleSchema',
    schema: '../persistence/schemas/roleSchema',
  };

  const operationPlanSchema = {
  name: 'operationPlanSchema',
  schema: '../persistence/schemas/operationPlanSchema',
};
  

  const roleController = {
    name: config.controllers.role.name,
    path: config.controllers.role.path
  }

  const roleRepo = {
    name: config.repos.role.name,
    path: config.repos.role.path
  }

  const userRepo = {
    name: config.repos.user.name,
    path: config.repos.user.path
  }

  const roleService = {
    name: config.services.role.name,
    path: config.services.role.path
  }

  

const operationPlanController = {
  name: config.controllers.operationPlan.name,
  path: config.controllers.operationPlan.path
};

const operationPlanRepo = {
  name: config.repos.operationPlan.name,
  path: config.repos.operationPlan.path
};

const operationPlanService = {
  name: config.services.operationPlan.name,
  path: config.services.operationPlan.path
};

    const vveSchema = {
        name: config.schemas.vve.name,
        schema: config.schemas.vve.schema,
    };

    const vveController = {
        name: config.controllers.vve.name,
        path: config.controllers.vve.path
    };

    const vveRepo = {
        name: config.repos.vve.name,
        path: config.repos.vve.path
    };

    const vveService = {
        name: config.services.vve.name,
        path: config.services.vve.path
    };


  await dependencyInjectorLoader({
  mongoConnection,
  schemas: [
    userSchema,
    roleSchema,
    operationPlanSchema,
      vveSchema 
  ],
  controllers: [
    roleController,
    operationPlanController,
      vveController
  ],
  repos: [
    roleRepo,
    userRepo,
    operationPlanRepo,
    vveRepo  
  ],
  services: [
    roleService,
    operationPlanService,
    vveService  
  ]
});

  Logger.info('✌️ Schemas, Controllers, Repositories, Services, etc. loaded');

  await expressLoader({ app: expressApp });
  Logger.info('✌️ Express loaded');

  const swaggerLoader = require('./swagger').default;
  swaggerLoader({ app: expressApp });


};
