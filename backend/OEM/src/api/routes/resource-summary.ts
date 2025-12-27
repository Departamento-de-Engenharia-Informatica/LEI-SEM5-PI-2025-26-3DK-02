import { Router } from 'express';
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
     *     summary: Retorna o resumo de alocaÃ§Ã£o de um recurso (Dock, Crane ou Staff)
     *     description: Agrega dados de Operation Plans salvos para calcular tempo total alocado e nÃºmero de operaÃ§Ãµes de um recurso especÃ­fico num perÃ­odo
     *     parameters:
     *       - in: query
     *         name: resourceType
     *         required: true
     *         schema:
     *           type: string
     *           enum: [DOCK, CRANE, STAFF]
     *         description: Tipo do recurso a consultar
     *       - in: query
     *         name: resourceId
     *         required: true
     *         schema:
     *           type: string
     *         description: Identificador Ãºnico do recurso
     *       - in: query
     *         name: startDate
     *         required: true
     *         schema:
     *           type: string
     *           format: date
     *         description: Data inicial do perÃ­odo (formato ISO 8601 - YYYY-MM-DD)
     *         example: "2024-01-01"
     *       - in: query
     *         name: endDate
     *         required: true
     *         schema:
     *           type: string
     *           format: date
     *         description: Data final do perÃ­odo (formato ISO 8601 - YYYY-MM-DD)
     *         example: "2024-12-31"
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
     *                   example: "DOCK"
     *                 resourceId:
     *                   type: string
     *                   example: "DOCK-001"
     *                 totalAllocatedTime:
     *                   type: number
     *                   description: Tempo total alocado em minutos
     *                   example: 1440
     *                 numberOfOperations:
     *                   type: number
     *                   description: NÃºmero de operaÃ§Ãµes que utilizaram este recurso
     *                   example: 15
     *                 startDate:
     *                   type: string
     *                   format: date-time
     *                   example: "2024-01-01T00:00:00.000Z"
     *                 endDate:
     *                   type: string
     *                   format: date-time
     *                   example: "2024-12-31T23:59:59.999Z"
     *       400:
     *         description: ParÃ¢metros invÃ¡lidos ou datas em formato incorreto
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 message:
     *                   type: string
     *                   example: "Invalid date format"
     *       404:
     *         description: Nenhum Operation Plan encontrado para os critÃ©rios especificados
     *       500:
     *         description: Erro interno do servidor
     */
    route.get('', (req, res, next) => ctrl.getResourceSummary(req, res, next));
};