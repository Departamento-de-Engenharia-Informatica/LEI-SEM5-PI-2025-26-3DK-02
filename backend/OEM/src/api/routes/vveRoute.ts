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
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               vvnId:
     *                 type: string
     *               vesselIdentifier:
     *                 type: string
     *               actualArrivalTime:
     *                 type: string
     *                 format: date-time
     *               creatorUserId:
     *                 type: string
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
     * /api/vve:
     *   put:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Atualizar operações executadas de um VVE em progresso
     *     description: Permite que o operador logístico atualize start/end times e recursos utilizados das operações.
     *     parameters:
     *       - in: header
     *         name: x-operator-id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID do operador que está executando a atualização.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/IVVEDTO'
     *     responses:
     *       200:
     *         description: VVE atualizada com sucesso.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/IVVEDTO'
     *       400:
     *         description: Falha de validação ou VVE não encontrada.
     */
    route.put('', (req, res, next) => ctrl.updateVVE(req, res, next));

        /**
     * @openapi
     * /api/vve/{vveId}/berth:
     *   patch:
     *     tags:
     *       - VesselVisitExecution
     *     summary: Atualizar hora real de atracação e cais utilizado
     *     description: |
     *       Permite ao operador logístico atualizar a hora real de atracação
     *       e o cais efetivamente utilizado por um navio.
     *       Caso o cais real difira do planeado, é registado automaticamente
     *       um aviso para efeitos de auditoria.
     *     parameters:
     *       - in: path
     *         name: vveId
     *         required: true
     *         schema:
     *           type: string
     *         description: ID da execução da visita do navio (VVE).
     *       - in: header
     *         name: x-operator-id
     *         required: true
     *         schema:
     *           type: string
     *         description: ID do operador que está a executar a atualização.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - actualBerthTime
     *               - actualDockId
     *             properties:
     *               actualBerthTime:
     *                 type: string
     *                 format: date-time
     *                 example: "2025-01-15T09:40:00Z"
     *               actualDockId:
     *                 type: string
     *                 example: "DOCK-7"
     *     responses:
     *       200:
     *         description: Berth time e cais atualizados com sucesso.
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/IVVEDTO'
     *       400:
     *         description: Falha de validação ou VVE não encontrada.
     */
    route.patch(
        '/:vveId/berth',
        (req, res, next) => ctrl.updateBerthAndDock(req, res, next)
    );


};
