/*import { Router } from 'express';
import { Container } from 'typedi';
import IResourceSummaryController from '../../controllers/IControllers/IResourceSummaryController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
    app.use('/resource-summary', route);

    const ctrl = Container.get(config.controllers.resourceSummary.name) as IResourceSummaryController;

    /**
     * @openapi
     * /api/resource-summary:
     *   get:
     *     tags:
     *       - ResourceSummary
     *     summary: Retorna o resumo de alocação de um recurso (Dock ou Crane)
     *     parameters:
     *       - in: query
     *         name: resourceType
     *         required: true
     *         schema:
     *           type: string
     *           enum: [DOCK, CRANE]
     *       - in: query
     *         name: resourceId
     *         required: true
     *         schema:
     *           type: string
     *       - in: query
     *         name: startDate
     *         required: true
     *         schema:
     *           type: string
     *           format: date
     *       - in: query
     *         name: endDate
     *         required: true
     *         schema:
     *           type: string
     *           format: date
     *     responses:
     *       200:
     *         description: Resumo do recurso obtido com sucesso
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 resourceType:
     *                   type: string
     *                 resourceId:
     *                   type: string
     *                 totalAllocatedTime:
     *                   type: number
     *                 numberOfOperations:
     *                   type: number
     *       400:
     *         description: Parâmetros inválidos
     *       500:
     *         description: Erro interno do servidor
     */
    /*
    route.get('', (req, res, next) => ctrl.getResourceSummary(req, res, next));
};
*/