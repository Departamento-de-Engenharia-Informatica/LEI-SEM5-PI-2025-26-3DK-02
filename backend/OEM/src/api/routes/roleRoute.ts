import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IRoleController from '../../controllers/IControllers/IRoleController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  app.use('/roles', route);
  const ctrl = Container.get(config.controllers.role.name) as IRoleController;

  /**
   * @openapi
   * /api/roles:
   *   post:
   *     tags:
   *       - Roles
   *     summary: Create a new role
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *     responses:
   *       201:
   *         description: Role created successfully
   */
  route.post(
    '',
    celebrate({
      body: Joi.object({
        name: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.createRole(req, res, next)
  );

  /**
   * @openapi
   * /api/roles:
   *   put:
   *     tags:
   *       - Roles
   *     summary: Update a role
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               id:
   *                 type: string
   *               name:
   *                 type: string
   *     responses:
   *       200:
   *         description: Role updated successfully
   */
  route.put(
    '',
    celebrate({
      body: Joi.object({
        id: Joi.string().required(),
        name: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.updateRole(req, res, next)
  );
};
