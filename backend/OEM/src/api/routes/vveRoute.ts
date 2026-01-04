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

    /**
     * @openapi
     * /api/vve/{vveId}/operations/{operationId}/start:
     *   patch:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Marcar operação como iniciada (US 4.1.9)
     *     description: Regista o início real de uma operação e atualiza o status
     *     parameters:
     *       - in: path
     *         name: vveId
     *         required: true
     *         schema:
     *           type: string
     *         description: ID do VVE
     *       - in: path
     *         name: operationId
     *         required: true
     *         schema:
     *           type: string
     *         description: ID da operação executada
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - actualStartTime
     *               - operatorId
     *             properties:
     *               actualStartTime:
     *                 type: number
     *                 description: Hora real de início (em horas decimais, ex 8.5 = 08:30)
     *                 example: 8.5
     *               cranesUsed:
     *                 type: number
     *                 description: Número de guindastes usados (opcional)
     *                 example: 2
     *               operatorId:
     *                 type: string
     *                 description: ID do operador que está a fazer o update
     *                 example: operator-123
     *     responses:
     *       200:
     *         description: Operação marcada como iniciada
     *       400:
     *         description: Erro de validação
     *       404:
     *         description: VVE ou operação não encontrada
     */
    route.patch('/:vveId/operations/:operationId/start', (req, res, next) =>
        ctrl.startOperation(req, res, next)
    );

    /**
     * @openapi
     * /api/vve/{vveId}/operations/{operationId}/complete:
     *   patch:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Marcar operação como completada (US 4.1.9)
     *     description: Regista o fim real de uma operação e atualiza o status
     *     parameters:
     *       - in: path
     *         name: vveId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: operationId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - actualEndTime
     *               - operatorId
     *             properties:
     *               actualEndTime:
     *                 type: number
     *                 description: Hora real de fim (em horas decimais)
     *                 example: 12.75
     *               cranesUsed:
     *                 type: number
     *                 description: Número final de guindastes usados
     *                 example: 3
     *               operatorId:
     *                 type: string
     *                 example: operator-123
     *     responses:
     *       200:
     *         description: Operação marcada como completada
     *       400:
     *         description: Erro - operação não foi iniciada ou dados inválidos
     */
    route.patch('/:vveId/operations/:operationId/complete', (req, res, next) =>
        ctrl.completeOperation(req, res, next)
    );

    /**
     * @openapi
     * /api/vve/{vveId}/operations/{operationId}:
     *   patch:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Atualizar detalhes de uma operação (US 4.1.9)
     *     description: Permite modificar tempos e recursos de uma operação em progresso
     *     parameters:
     *       - in: path
     *         name: vveId
     *         required: true
     *         schema:
     *           type: string
     *       - in: path
     *         name: operationId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - operatorId
     *             properties:
     *               actualStartTime:
     *                 type: number
     *                 example: 8.5
     *               actualEndTime:
     *                 type: number
     *                 example: 12.75
     *               cranesUsed:
     *                 type: number
     *                 example: 2
     *               operatorId:
     *                 type: string
     *                 example: operator-123
     *     responses:
     *       200:
     *         description: Operação atualizada com sucesso
     *       400:
     *         description: Dados inválidos
     */
    route.patch('/:vveId/operations/:operationId', (req, res, next) =>
        ctrl.updateExecutedOperation(req, res, next)
    );

    /**
     * @openapi
     * /api/vve/{vveId}/complete:
     *   patch:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Marcar VVE como completada (US 4.1.11)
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
     *             required:
     *               - actualUnberthTime
     *               - actualPortDepartureTime
     *             properties:
     *               actualUnberthTime:
     *                 type: string
     *                 format: date-time
     *               actualPortDepartureTime:
     *                 type: string
     *                 format: date-time
     *     responses:
     *       200:
     *         description: VVE marcada como completada
     *       400:
     *         description: Dados inválidos ou VVE não pode ser completada
     */
    route.patch('/:vveId/complete', (req, res, next) =>
        ctrl.completeVVE(req, res, next)
    );
};