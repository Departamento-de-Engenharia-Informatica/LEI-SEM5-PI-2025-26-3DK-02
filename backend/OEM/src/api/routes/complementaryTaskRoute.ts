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

    /**
     * @openapi
     * /api/complementary-tasks:
     *   post:
     *     tags:
     *       - Complementary Tasks
     *     summary: Create a complementary task
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               title:
     *                 type: string
     *               categoryId:
     *                 type: string
     *               startTime:
     *                 type: number
     *               endTime:
     *                 type: number
     *               runsInParallel:
     *                 type: boolean
     *     responses:
     *       201:
     *         description: Created
     */
    // Create
    route.post('', (req, res, next) => ctrl.createTask(req, res, next));

    /**
     * @openapi
     * /api/complementary-tasks:
     *   get:
     *     tags:
     *       - Complementary Tasks
     *     summary: List all complementary tasks
     *     responses:
     *       200:
     *         description: Array of tasks
     */
    // List all
    route.get('', (req, res, next) => ctrl.getAllTasks(req, res, next));

    /**
     * @openapi
     * /api/complementary-tasks/vvn/{vvnId}:
     *   get:
     *     tags:
     *       - Complementary Tasks
     *     summary: Get tasks by vessel visit id
     *     parameters:
     *       - in: path
     *         name: vvnId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Array of tasks for the given vvnId
     */
    // Get by vessel visit id
    // NOTE: Keep this route before '/:id' so 'vvn' is not interpreted as an id param
    route.get('/vvn/:vvnId', (req, res, next) => ctrl.getTasksByVvnId(req, res, next));

    /**
     * @openapi
     * /api/complementary-tasks/{id}:
     *   get:
     *     tags:
     *       - Complementary Tasks
     *     summary: Get a complementary task by id
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Task object
     *       404:
     *         description: Not found
     */
    // Get by id
    route.get('/:id', (req, res, next) => ctrl.getTaskById(req, res, next));

    /**
     * @openapi
     * /api/complementary-tasks:
     *   put:
     *     tags:
     *       - Complementary Tasks
     *     summary: Update a complementary task
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *     responses:
     *       200:
     *         description: Updated
     */
    // Update
    route.put('', (req, res, next) => ctrl.updateTask(req, res, next));

    /**
     * @openapi
     * /api/complementary-tasks/{id}:
     *   delete:
     *     tags:
     *       - Complementary Tasks
     *     summary: Delete a complementary task
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Deleted
     */
    // Delete
    route.delete('/:id', (req, res, next) => ctrl.deleteTask(req, res, next));
};
