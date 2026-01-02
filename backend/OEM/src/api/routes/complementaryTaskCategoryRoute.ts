import { Router } from 'express';
import { Container } from 'typedi';

import IComplementaryTaskCategoryController from '../../controllers/IControllers/IComplementaryTaskCategoryController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
    app.use('/complementary-task-categories', route);

    const ctrl = Container.get(
        config.controllers.complementaryTaskCategory.name
    ) as IComplementaryTaskCategoryController;

    /**
     * @openapi
     * /api/complementary-task-categories:
     *   post:
     *     tags:
     *       - ComplementaryTaskCategory
     *     summary: Criar uma nova categoria de tarefa complementar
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
     *             properties:
     *               code:
     *                 type: string
     *                 example: "CTC001"
     *               name:
     *                 type: string
     *                 example: "Security Check"
     *               description:
     *                 type: string
     *                 example: "Standard security inspection before docking"
     *               defaultDuration:
     *                 type: string
     *                 example: "01:00"
     *               expectedImpact:
     *                 type: string
     *                 example: "Minor delay in cargo operations"
     *     responses:
     *       201:
     *         description: Categoria criada com sucesso.
     *       400:
     *         description: Código duplicado ou formato inválido.
     */
    route.post('', (req, res, next) =>
        ctrl.createCategory(req, res, next)
    );

    /**
     * @openapi
     * /api/complementary-task-categories/{id}:
     *   get:
     *     tags:
     *       - ComplementaryTaskCategory
     *     summary: Obter categoria pelo ID
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Categoria encontrada.
     *       404:
     *         description: Categoria não encontrada.
     */
    route.get('/:id', (req, res, next) =>
        ctrl.getCategoryById(req, res, next)
    );

    /**
     * @openapi
     * /api/complementary-task-categories:
     *   get:
     *     tags:
     *       - ComplementaryTaskCategory
     *     summary: Listar todas as categorias
     *     responses:
     *       200:
     *         description: Lista de categorias recuperada.
     */
    route.get('', (req, res, next) =>
        ctrl.getAllCategories(req, res, next)
    );

    /**
     * @openapi
     * /api/complementary-task-categories/code/{code}:
     *   get:
     *     tags:
     *       - ComplementaryTaskCategory
     *     summary: Procurar categoria pelo código
     *     parameters:
     *       - in: path
     *         name: code
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Categoria encontrada.
     *       404:
     *         description: Categoria não encontrada.
     */
    route.get('/code/:code', (req, res, next) =>
        ctrl.getCategoryByCode(req, res, next)
    );

    /**
     * @openapi
     * /api/complementary-task-categories/search:
     *   get:
     *     tags:
     *       - ComplementaryTaskCategory
     *     summary: Pesquisar categorias por nome (case-insensitive)
     *     parameters:
     *       - in: query
     *         name: name
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Resultados da pesquisa.
     */
    route.get('/search', (req, res, next) =>
        ctrl.searchByName(req, res, next)
    );

    /**
     * @openapi
     * /api/complementary-task-categories:
     *   put:
     *     tags:
     *       - ComplementaryTaskCategory
     *     summary: Atualizar uma categoria existente
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - id
     *             properties:
     *               id:
     *                 type: string
     *               name:
     *                 type: string
     *               description:
     *                 type: string
     *     responses:
     *       200:
     *         description: Atualizada com sucesso.
     *       404:
     *         description: ID não encontrado.
     */
    route.put('', (req, res, next) =>
        ctrl.updateCategory(req, res, next)
    );
};
