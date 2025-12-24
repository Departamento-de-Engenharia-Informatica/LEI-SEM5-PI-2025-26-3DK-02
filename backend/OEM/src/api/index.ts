import { Router } from 'express';
import userRoutes from './routes/userRoute';
import roleRoutes from './routes/roleRoute';
import operationPlanRoutes from './routes/operationPlanRoutes';
import vveRoutes from './routes/vveRoute';
import "../controllers/operationPlanController";


export default () => {
  const app = Router();

  userRoutes(app);   // attaches /auth and /users
  roleRoutes(app);   // attaches /roles
  operationPlanRoutes(app);
  vveRoutes(app);

  return app;
};
