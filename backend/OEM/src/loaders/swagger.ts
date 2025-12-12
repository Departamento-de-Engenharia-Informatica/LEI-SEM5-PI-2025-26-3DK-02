import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import path from "path";

export default ({ app }: { app: express.Application }) => {
  const options = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "OEM Module API",
        version: "1.0.0",
        description: "API documentation for the OEM backend service",
      },
    },
    apis: [path.join(__dirname, "../api/routes/*.ts")],
  };

  console.log("Swagger loading routes from:", path.join(__dirname, "../api/routes/*.ts"));

  const swaggerSpec = swaggerJsdoc(options);

  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};
