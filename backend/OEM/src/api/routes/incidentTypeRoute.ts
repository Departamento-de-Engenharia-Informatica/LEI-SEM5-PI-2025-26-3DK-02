// src/api/routes/incidentTypeRoute.ts
import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IIncidentTypeController from '../../controllers/IControllers/IIncidentTypeController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
    app.use('/incident-types', route);

    const ctrl = Container.get(
        config.controllers.incidentType.name
    ) as IIncidentTypeController;

    /**
     * @openapi
     * /api/incident-types:
     *   post:
     *     tags:
     *       - Incident Types
     *     summary: Create a new incident type
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - code
     *               - name
     *               - description
     *               - severity
     *             properties:
     *               code:
     *                 type: string
     *                 example: T-INC001
     *               name:
     *                 type: string
     *                 example: Equipment Failure
     *               description:
     *                 type: string
     *               severity:
     *                 type: string
     *                 enum: [Minor, Major, Critical]
     *               parentTypeId:
     *                 type: string
     *               createdBy:
     *                 type: string
     *     responses:
     *       201:
     *         description: Incident type created successfully
     *       400:
     *         description: Validation error
     */
    route.post(
        '/',
        celebrate({
            body: Joi.object({
                code: Joi.string().regex(/^T-INC\d{3}$/).required(), // ← MUDEI pattern() para regex()
                name: Joi.string().required(),
                description: Joi.string().required(),
                severity: Joi.string().valid('Minor', 'Major', 'Critical').required(),
                parentTypeId: Joi.string().optional(),
                createdBy: Joi.string().optional()
            })
        }),
        (req, res, next) => ctrl.createIncidentType(req, res, next)
    );

    /**
     * @openapi
     * /api/incident-types/{id}:
     *   put:
     *     tags:
     *       - Incident Types
     *     summary: Update an incident type
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               name:
     *                 type: string
     *               description:
     *                 type: string
     *               severity:
     *                 type: string
     *                 enum: [Minor, Major, Critical]
     *               isActive:
     *                 type: boolean
     *     responses:
     *       200:
     *         description: Incident type updated
     *       400:
     *         description: Error
     */
    route.put(
        '/:id',
        celebrate({
            body: Joi.object({
                name: Joi.string().optional(),
                description: Joi.string().optional(),
                severity: Joi.string().valid('Minor', 'Major', 'Critical').optional(),
                isActive: Joi.boolean().optional()
            })
        }),
        (req, res, next) => ctrl.updateIncidentType(req, res, next)
    );
    /**
     * @openapi
     * /api/incident-types/hierarchy:
     *   get:
     *     tags:
     *       - Incident Types
     *     summary: Get full hierarchy tree
     *     responses:
     *       200:
     *         description: Hierarchical structure
     */
    route.get('/hierarchy', (req, res, next) => ctrl.getHierarchy(req, res, next));
    /**
     * @openapi
     * /api/incident-types/root:
     *   get:
     *     tags:
     *       - Incident Types
     *     summary: Get root incident types (no parent)
     *     responses:
     *       200:
     *         description: Root types
     */
    route.get('/root', (req, res, next) => ctrl.getRootIncidentTypes(req, res, next));
    /**
     * @openapi
     * /api/incident-types/parent/{parentId}:
     *   get:
     *     tags:
     *       - Incident Types
     *     summary: Get child types of a parent
     *     parameters:
     *       - in: path
     *         name: parentId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Child types
     */
    route.get('/parent/:parentId', (req, res, next) => ctrl.getIncidentTypesByParent(req, res, next));


    /**
     * @openapi
     * /api/incident-types/{id}:
     *   get:
     *     tags:
     *       - Incident Types
     *     summary: Get incident type by ID
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Incident type found
     *       404:
     *         description: Not found
     */
    route.get('/:id', (req, res, next) => ctrl.getIncidentTypeById(req, res, next));

    /**
     * @openapi
     * /api/incident-types:
     *   get:
     *     tags:
     *       - Incident Types
     *     summary: Get all incident types
     *     responses:
     *       200:
     *         description: List of incident types
     */
    route.get('/', (req, res, next) => ctrl.getAllIncidentTypes(req, res, next));


 
    /**
     * @openapi
     * /api/incident-types/{id}:
     *   delete:
     *     tags:
     *       - Incident Types
     *     summary: Deactivate incident type
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       204:
     *         description: Deactivated
     *       400:
     *         description: Cannot deactivate (has active children)
     */
    route.delete('/:id', (req, res, next) => ctrl.deactivateIncidentType(req, res, next));
};