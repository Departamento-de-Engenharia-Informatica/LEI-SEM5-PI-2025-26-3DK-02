// src/api/routes/incidentRoute.ts
import { Router } from 'express';
import { Container } from 'typedi';
import IIncidentController from '../../controllers/IControllers/IIncidentController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
    app.use('/incidents', route);

    const ctrl = Container.get(
        config.controllers.incident.name
    ) as IIncidentController;

    /**
     * @openapi
     * /api/incidents:
     *   post:
     *     tags:
     *       - Incidents
     *     summary: Registar um novo incidente operacional
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               incidentTypeId:
     *                 type: string
     *               description:
     *                 type: string
     *               severity:
     *                 type: string
     *                 enum: [minor, major, critical]
     *               startTime:
     *                 type: string
     *                 format: date-time
     *               responsibleUserId:
     *                 type: string
     *               affectedVVEIds:
     *                 type: array
     *                 items:
     *                   type: string
     *     responses:
     *       201:
     *         description: Incidente registado com sucesso.
     *       400:
     *         description: Erro nos dados enviados.
     */
    route.post('', (req, res, next) =>
        ctrl.createIncident(req, res, next)
    );

    /**
     * @openapi
     * /api/incidents:
     *   get:
     *     tags:
     *       - Incidents
     *     summary: Listar incidentes com filtros (severidade, status, vve)
     *     parameters:
     *       - in: query
     *         name: severity
     *         schema:
     *           type: string
     *       - in: query
     *         name: status
     *         schema:
     *           type: string
     *       - in: query
     *         name: vveId
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Lista de incidentes recuperada com sucesso.
     */
    route.get('', (req, res, next) =>
        ctrl.getIncidents(req, res, next)
    );

    /**
     * @openapi
     * /api/incidents/{id}/vve:
     *   post:
     *     tags:
     *       - Incidents
     *     summary: Associar uma VVE a um incidente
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
     *               affectedVVEIds:
     *                 type: array
     *                 items:
     *                   type: string
     *     responses:
     *       200:
     *         description: VVE associada com sucesso.
     */
    route.post('/:id/vve', (req, res, next) => ctrl.addVVEToIncident(req, res, next));


    /**
     * @openapi
     * /api/incidents/{id}/vve/{vveId}:
     *   delete:
     *     tags:
     *       - Incidents
     *     summary: Remover (Detach) uma VVE de um incidente
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: vveId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: VVE desassociada com sucesso.
     */
    route.delete('/:id/vve/:vveId', (req, res, next) =>
        ctrl.deleteIncident(req, res, next)
    );


    /**
     * @openapi
     * /api/incidents/{id}/resolve:
     *   patch:
     *     tags:
     *       - Incidents
     *     summary: Marcar incidente como resolvido
     *     description: Define o end time e calcula automaticamente a duração.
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
     *               endTime:
     *                 type: string
     *                 format: date-time
     *     responses:
     *       200:
     *         description: Incidente resolvido e duração calculada.
     */
    route.patch('/:id/resolve', (req, res, next) =>
        ctrl.resolveIncident(req, res, next)
    );
};
