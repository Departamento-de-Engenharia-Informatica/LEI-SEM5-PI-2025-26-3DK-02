import { Router } from 'express';
import userRoutes from './routes/userRoute';
import roleRoutes from './routes/roleRoute';
import operationPlanRoutes from './routes/operationPlanRoutes';
import vveRoutes from './routes/vveRoute';
import resourceSummaryRoutes from './routes/resource-summary';
import '../controllers/operationPlanController';
import incidentRoutes from './routes/incidentRoute';
import incidentTypeRoute from "./routes/incidentTypeRoute";
import complementaryTaskCategoryRoute from './routes/complementaryTaskCategoryRoute';
import complementaryTaskRoute from './routes/complementaryTaskRoute';
import { PrivacyPolicy } from '../domain/privacyPolicy';
import privacyPolicyRoute from './routes/privacyPolicyRoute';

export default () => {
  const app = Router();

    userRoutes(app);               // attaches /auth and /users
    roleRoutes(app);               // attaches /roles
    operationPlanRoutes(app);      // attaches /operationPlan
    vveRoutes(app);                // attaches /vve
    resourceSummaryRoutes(app);    // attaches /resource-summary
    incidentRoutes(app);           // attaches /incidents
    incidentTypeRoute(app);        // attaches /incident-types
    complementaryTaskCategoryRoute(app); // attaches /complementary-task-categories
    complementaryTaskRoute(app); // attaches /complementary-tasks
    privacyPolicyRoute(app);     // attaches /privacy-policies
    return app;
};