import { Router } from 'express';
import { Container } from 'typedi';

import IOperationPlanController from '../../controllers/IControllers/IOperationPlanController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  app.use('/operation-plans', route);

  const controller = Container.get(
    config.controllers.operationPlan.name
  ) as IOperationPlanController;


  // CREATE Operation Plan (called after IartiAPI result)

  route.post('/', (req, res, next) =>
    controller.createOperationPlan(req, res, next)
  );

  // GET ALL Operation Plans

  route.get('/', (req, res, next) =>
    controller.getAll(req, res, next)
  );

  // GET Operation Plans by Date

  route.get('/date/:date', (req, res, next) =>
    controller.getByDate(req, res, next)
  );
};
