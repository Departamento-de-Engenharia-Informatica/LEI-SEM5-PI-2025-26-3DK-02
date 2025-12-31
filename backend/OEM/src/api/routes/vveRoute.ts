import { Router } from 'express';
import { Container } from 'typedi';
import IVVEController from '../../controllers/IControllers/IVVEController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
    app.use('/vve', route);

    const ctrl = Container.get(config.controllers.vve.name) as IVVEController;

    /**
     * @openapi
     * /api/vve:
     *   post:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Registar a chegada real de um navio (VVE)
     *     description: |
     *       Regista a execução de uma visita de navio, incluindo o cais planeado
     *       fornecido pelo módulo de planeamento.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - vvnId
     *               - vesselIdentifier
     *               - actualArrivalTime
     *               - creatorUserId
     *               - plannedDockId
     *             properties:
     *               vvnId:
     *                 type: string
     *                 example: "VVN-123"
     *               vesselIdentifier:
     *                 type: string
     *                 example: "MSC Aurora"
     *               actualArrivalTime:
     *                 type: string
     *                 format: date-time
     *                 example: "2025-12-30T18:09:34.565Z"
     *               creatorUserId:
     *                 type: string
     *                 example: "planner-1"
     *               plannedDockId:
     *                 type: string
     *                 example: "DOCK-A"
     *     responses:
     *       201:
     *         description: Criado com sucesso.
     *       400:
     *         description: Erro na validação ou VVN não encontrada.
     */
    route.post('', (req, res, next) => ctrl.createVVE(req, res, next));


    /**
     * @openapi
     * /api/vve/{vvnId}:
     *   get:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Procurar execuções por ID da Nomeação (VVN)
     *     parameters:
     *       - in: path
     *         name: vvnId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Lista de execuções encontrada.
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 type: object
     *                 properties:
     *                   domainId:
     *                     type: string
     *                   vvnId:
     *                     type: string
     *                   vesselIdentifier:
     *                     type: string
     *                   actualArrivalTime:
     *                     type: string
     *                     format: date-time
     *                   creatorUserId:
     *                     type: string
     *                   status:
     *                     type: string
     *                     example: "In Progress"
     *       404:
     *         description: Nenhuma execução encontrada para esta VVN.
     */
    route.get('/:vvnId', (req, res, next) => ctrl.getVVEByVvnId(req, res, next));

    /**
     * @openapi
     * /api/vve:
     *   get:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Listar todas as execuções de visitas (VVEs)
     *     description: Retorna uma lista com todos os registos de chegada de navios existentes no sistema.
     *     responses:
     *       200:
     *         description: Lista de execuções recuperada com sucesso.
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 type: object
     *                 properties:
     *                   domainId:
     *                     type: string
     *                   vvnId:
     *                     type: string
     *                   vesselIdentifier:
     *                     type: string
     *                   actualArrivalTime:
     *                     type: string
     *                     format: date-time
     *                   status:
     *                     type: string
     *                     example: "In Progress"
     *       400:
     *         description: Erro ao processar o pedido.
     */
    route.get('', (req, res, next) => ctrl.getAllVVEs(req, res, next));


    /**
     * @openapi
     * /api/vve/{vveId}/berth:
     *   patch:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Atualizar hora de atracação e cais real
     *     parameters:
     *       - in: path
     *         name: vveId
     *         required: true
     *         schema:
     *           type: string
     *       - in: header
     *         name: x-operator-id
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
     *               actualBerthTime:
     *                 type: string
     *                 format: date-time
     *               actualDockId:
     *                 type: string
     *     responses:
     *       200:
     *         description: Atualizado com sucesso
     */
    route.patch('/:vveId/berth', (req, res, next) =>
      ctrl.updateBerthAndDock(req, res, next)
    );


};
