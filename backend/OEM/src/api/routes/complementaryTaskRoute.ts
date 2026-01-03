import { Router } from 'express';
import { Container } from 'typedi';

import IComplementaryTaskController from '../../controllers/IControllers/IComplementaryTaskController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
    app.use('/complementary-tasks', route);

    const ctrl = Container.get(
        config.controllers.complementaryTask.name
    ) as IComplementaryTaskController;

    // Create
    route.post('', (req, res, next) => ctrl.createTask(req, res, next));

    // List all
    route.get('', (req, res, next) => ctrl.getAllTasks(req, res, next));

    // Get by id
    route.get('/:id', (req, res, next) => ctrl.getTaskById(req, res, next));

    // Get by vessel visit id
    route.get('/vvn/:vvnId', (req, res, next) => ctrl.getTasksByVvnId(req, res, next));

    // Update
    route.put('', (req, res, next) => ctrl.updateTask(req, res, next));

    // Delete
    route.delete('/:id', (req, res, next) => ctrl.deleteTask(req, res, next));
};

