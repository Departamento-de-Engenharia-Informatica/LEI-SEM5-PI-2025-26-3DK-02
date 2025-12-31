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
     *             required:
     *               - vvnId
     *               - date
     *               - algorithm
     *               - totalDelay
     *               - operations
     *             properties:
     *               vvnId:
     *                 type: string
     *                 description: Vessel Visit Number ID
     *                 example: 123e4567-e89b-12d3-a456-426614174000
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
                vvnId: Joi.string().uuid().required(), 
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
     * /api/operation-plans/{id}:
     *   put:
     *     tags:
     *       - Operation Plans
     *     summary: Update an operation plan
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *         description: The operation plan domain ID
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - changeReason
     *             properties:
     *               date:
     *                 type: string
     *                 example: 2026-11-06
     *               algorithm:
     *                 type: string
     *                 example: multi-crane-auto
     *               totalDelay:
     *                 type: number
     *                 example: 150
     *               updatedBy:
     *                 type: string
     *                 example: john.doe
     *               changeReason:
     *                 type: string
     *                 example: Vessel arrival time changed
     *               operations:
     *                 type: array
     *                 items:
     *                   type: object
     *                   properties:
     *                     dock:
     *                       type: string
     *                       example: A1
     *                     vesselName:
     *                       type: string
     *                       example: MSC Oscar
     *                     startTime:
     *                       type: number
     *                       example: 8.5
     *                     endTime:
     *                       type: number
     *                       example: 12.5
     *                     cranesUsed:
     *                       type: number
     *                       example: 3
     *     responses:
     *       200:
     *         description: Operation Plan updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 domainId:
     *                   type: string
     *                 vvnId:
     *                   type: string
     *                 date:
     *                   type: string
     *                 algorithm:
     *                   type: string
     *                 totalDelay:
     *                   type: number
     *                 operations:
     *                   type: array
     *       400:
     *         description: Validation error or plan not found
     */
    route.put(
        "/:id",
        celebrate({
            body: Joi.object({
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
     * /api/operation-plans/range:
     *   get:
     *     tags:
     *       - Operation Plans
     *     summary: List operation plans within a date range
     *     parameters:
     *       - in: query
     *         name: startDate
     *         required: true
     *         schema:
     *           type: string
     *         example: "2025-06-01"
     *       - in: query
     *         name: endDate
     *         required: true
     *         schema:
     *           type: string
     *         example: "2025-06-07"
     *     responses:
     *       200:
     *         description: Operation plans found
     *       400:
     *         description: Invalid date range
     */
    route.get(
      '/range',
      (req, res, next) => ctrl.getByDateRange(req, res, next)
    );

    /**
     * @openapi
     * /api/operation-plans/vessel/{vesselIdentifier}:
     *   get:
     *     tags:
     *       - Operation Plans
     *     summary: List operation plans by vessel identifier
     *     parameters:
     *       - in: path
     *         name: vesselIdentifier
     *         required: true
     *         schema:
     *           type: string
     *         example: "MSC123457"
     *     responses:
     *       200:
     *         description: Operation plans found
     *       400:
     *         description: Invalid vessel identifier
     */
    route.get(
      '/vessel/:vesselIdentifier',
      (req, res, next) =>
        ctrl.getByVesselIdentifier(req, res, next)
    );

    /**
     * @openapi
     * /api/operation-plans/regenerate:
     *   post:
     *     tags:
     *       - Operation Plans
     *     summary: Regenerate operation plans for a date
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - date
     *             properties:
     *               date:
     *                 type: string
     *                 example: 2025-12-31
     *               algorithm:
     *                 type: string
     *                 example: multi-crane-auto
     *               overwrite:
     *                 type: boolean
     *               author:
     *                 type: string
     *     responses:
     *       200:
     *         description: Plans regenerated
     */
    route.post(
        '/regenerate',
        celebrate({
            body: Joi.object({
                date: Joi.string().required(),
                algorithm: Joi.string().optional(),
                overwrite: Joi.boolean().optional(),
                author: Joi.string().optional()
            })
        }),
        (req, res, next) => ctrl.regenerateForDate(req, res, next)
    );

    /**
     * @openapi
     * /api/operation-plans/missing:
     *   get:
     *     tags:
     *       - Operation Plans
     *     summary: Get VVNs (Vessel Visit Notifications) that do not yet have an Operation Plan
     *     parameters:
     *       - in: query
     *         name: date
     *         required: false
     *         schema:
     *           type: string
     *         description: ISO date to filter VVNs (yyyy-mm-dd)
     *     responses:
     *       200:
     *         description: List of VVNs without operation plans
     */
    route.get(
        '/missing',
        celebrate({
            query: Joi.object({
                date: Joi.string().optional()
            })
        }),
        (req, res, next) => ctrl.getVVNsWithoutOperationPlan(req, res, next)
    );

};