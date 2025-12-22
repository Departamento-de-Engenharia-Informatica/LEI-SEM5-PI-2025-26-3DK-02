import { Router } from "express";
import { celebrate, Joi } from "celebrate";
import { Container } from "typedi";
import config from "../../../config";

import IOperationPlanController from "../../controllers/IControllers/IOperationPlanController";

const route = Router();

export default (app: Router) => {
  app.use("/operation-plans", route);

  const ctrl = Container.get(
    config.controllers.operationPlan.name
  ) as IOperationPlanController;

  /**
   * @openapi
   * /api/operation-plans:
   *   post:
   *     tags:
   *       - Operation Plans
   *     summary: Create an operation plan
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               vvnId:
   *                type: string
   *                example: vvn-12345
   *               date:
   *                 type: string
   *                 example: 2026-11-05
   *               algorithm:
   *                 type: string
   *                 example: multi-crane-auto
   *               totalDelay:
   *                 type: number
   *               createdBy:
   *                 type: string
   *                 example: system
   *               operations:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     dock:
   *                       type: string
   *                     vesselName:
   *                       type: string
   *                     startTime:
   *                       type: number
   *                     endTime:
   *                       type: number
   *                     cranesUsed:
   *                       type: number
   *     responses:
   *       201:
   *         description: Operation Plan created successfully
   *       400:
   *         description: Validation error
   */
  route.post(
    "/",
    celebrate({
      body: Joi.object({
        date: Joi.string().required(),
        algorithm: Joi.string().required(),
        totalDelay: Joi.number().required(),
        createdBy: Joi.string().optional(),
        operations: Joi.array().items(
          Joi.object({
            dock: Joi.string().required(),
            vesselName: Joi.string().required(),
            startTime: Joi.number().required(),
            endTime: Joi.number().required(),
            cranesUsed: Joi.number().optional(),
          })
        ).required(),
      }),
    }),
    (req, res, next) =>
      ctrl.createOperationPlan(req, res, next)
  );

  /**
   * @openapi
   * /api/operation-plans:
   *   get:
   *     tags:
   *       - Operation Plans
   *     summary: Get all operation plans
   *     responses:
   *       200:
   *         description: List of operation plans
   */

    route.put(
        "/:id",  
        celebrate({
            body: Joi.object({
                id: Joi.string().optional(), // ← o ID vem do path, não do body
                date: Joi.string().optional(),
                algorithm: Joi.string().optional(),
                totalDelay: Joi.number().optional(),
                updatedBy: Joi.string().optional(),
                changeReason: Joi.string().required(),
                operations: Joi.array().items(
                    Joi.object({
                        dock: Joi.string().optional(),
                        vesselName: Joi.string().optional(),
                        startTime: Joi.number().optional(),
                        endTime: Joi.number().optional(),
                        cranesUsed: Joi.number().optional(),
                    })
                ).optional(),
            }),
        }),
        (req, res, next) =>
            ctrl.updateOperationPlan(req, res, next)
    );
  
  
  route.get(
    "/",
    (req, res, next) =>
      ctrl.getAll(req, res, next)
  );

  /**
   * @openapi
   * /api/operation-plans/date/{date}:
   *   get:
   *     tags:
   *       - Operation Plans
   *     summary: Get operation plans by date
   *     parameters:
   *       - in: path
   *         name: date
   *         required: true
   *         schema:
   *           type: string
   *         example: 2026-11-05
   *     responses:
   *       200:
   *         description: Operation plans for a given date
   */
  route.get(
    "/date/:date",
    (req, res, next) =>
      ctrl.getByDate(req, res, next)
  );

    /**
     * @openapi
     * /api/operation-plans/resource-summary:
     *   get:
     *     tags:
     *       - Operation Plans
     *     summary: Get resource allocation summary for a given period
     *     parameters:
     *       - in: query
     *         name: resourceType
     *         required: true
     *         schema:
     *           type: string
     *           example: crane
     *       - in: query
     *         name: resourceId
     *         required: true
     *         schema:
     *           type: string
     *           example: crane-3
     *       - in: query
     *         name: startDate
     *         required: true
     *         schema:
     *           type: string
     *           example: 2026-11-01
     *       - in: query
     *         name: endDate
     *         required: true
     *         schema:
     *           type: string
     *           example: 2026-11-30
     *     responses:
     *       200:
     *         description: Resource allocation summary
     */
    route.get(
        "/resource-summary",
        celebrate({
            query: Joi.object({
                resourceType: Joi.string().required(),
                resourceId: Joi.string().required(),
                startDate: Joi.string().required(),
                endDate: Joi.string().required(),
            }),
        }),
        (req, res, next) =>
            ctrl.getResourceAllocationSummary(req, res, next)
    );

};
