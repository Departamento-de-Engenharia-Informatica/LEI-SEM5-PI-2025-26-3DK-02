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
     * /vve:
     * post:
     * tags:
     * - VesselVisitExecution
     * summary: Registar a chegada real de um navio (VVE)
     * description: Cria um registo de execução de visita baseado numa VVN existente.
     * requestBody:
     * required: true
     * content:
     * application/json:
     * schema:
     * type: object
     * properties:
     * vvnId:
     * type: string
     * description: GUID da nomeação (VVN) existente
     * vesselIdentifier:
     * type: string
     * description: Nome ou código do navio
     * actualArrivalTime:
     * type: string
     * format: date-time
     * description: Data e hora real de chegada
     * creatorUserId:
     * type: string
     * description: ID do utilizador que regista
     * responses:
     * 201:
     * description: Criado com sucesso.
     * 400:
     * description: Erro na validação ou VVN não encontrada.
     */
    route.post('', (req, res, next) => ctrl.createVVE(req, res, next));

    /**
     * @openapi
     * /vve/{vvnId}:
     * get:
     * tags:
     * - VesselVisitExecution
     * summary: Procurar execução por ID da Nomeação (VVN)
     * parameters:
     * - in: path
     * name: vvnId
     * required: true
     * schema:
     * type: string
     * responses:
     * 200:
     * description: Registo encontrado.
     * 404:
     * description: Execução não encontrada para esta VVN.
     */
    route.get('/:vvnId', (req, res, next) => ctrl.getVVEByVvnId(req, res, next));

    /**
     * @openapi
     * /vve:
     * get:
     * tags:
     * - VesselVisitExecution
     * summary: Listar todas as execuções de visitas (VVEs)
     * description: Retorna uma lista com todos os registos de chegada de navios existentes no sistema.
     * responses:
     * 200:
     * description: Lista de execuções recuperada com sucesso.
     * content:
     * application/json:
     * schema:
     * type: array
     * items:
     * type: object
     * properties:
     * domainId:
     * type: string
     * vvnId:
     * type: string
     * vesselIdentifier:
     * type: string
     * actualArrivalTime:
     * type: string
     * format: date-time
     * status:
     * type: string
     * example: "In Progress"
     * 400:
     * description: Erro ao processar o pedido.
     */
    route.get('', (req, res, next) => ctrl.getAllVVEs(req, res, next));
};