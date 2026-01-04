import { Router } from "express";
import { celebrate, Joi } from "celebrate";
import { Container } from "typedi";
import config from "../../../config";

import IPrivacyPolicyController from "../../controllers/IControllers/IPrivacyPolicyController";

const route = Router();

export default (app: Router) => {
  app.use("/privacy-policy", route);

  const ctrl = Container.get(
    config.controllers.privacyPolicyController.name
  ) as IPrivacyPolicyController;

  /**
   * @openapi
   * /api/privacy-policy:
   *   post:
   *     tags:
   *       - Privacy Policy
   *     summary: Publish a new privacy policy (creates a new version)
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - content
   *               - createdBy
   *             properties:
   *               content:
   *                 type: string
   *                 description: Privacy policy text
   *               createdBy:
   *                 type: string
   *                 example: admin
   *     responses:
   *       201:
   *         description: Privacy policy published successfully
   *       400:
   *         description: Validation error
   */
  route.post(
    "/",
    celebrate({
      body: Joi.object({
        content: Joi.string().min(10).required(),
        createdBy: Joi.string().required()
      })
    }),
    (req, res, next) => ctrl.publishPolicy(req, res, next)
  );

  /**
   * @openapi
   * /api/privacy-policy/current:
   *   get:
   *     tags:
   *       - Privacy Policy
   *     summary: Get the current (latest) privacy policy
   *     responses:
   *       200:
   *         description: Current privacy policy
   */
  route.get(
    "/current",
    (req, res, next) => ctrl.getCurrentPolicy(req, res, next)
  );

  /**
   * @openapi
   * /api/privacy-policy/history:
   *   get:
   *     tags:
   *       - Privacy Policy
   *     summary: Get the full privacy policy history
   *     responses:
   *       200:
   *         description: List of privacy policy versions
   */
  route.get(
    "/history",
    (req, res, next) => ctrl.getPolicyHistory(req, res, next)
  );

  /**
   * @openapi
   * /api/privacy-policy/{version}:
   *   get:
   *     tags:
   *       - Privacy Policy
   *     summary: Get a specific privacy policy by version
   *     parameters:
   *       - in: path
   *         name: version
   *         required: true
   *         schema:
   *           type: number
   *         example: 2
   *     responses:
   *       200:
   *         description: Privacy policy version
   *       404:
   *         description: Privacy policy not found
   */
  route.get(
    "/:version",
    celebrate({
      params: Joi.object({
        version: Joi.number().integer().positive().required()
      })
    }),
    (req, res, next) => ctrl.getPolicyByVersion(req, res, next)
  );
};
