import { Router } from 'express';
import userRoutes from './routes/userRoute';
import roleRoutes from './routes/roleRoute';
import operationPlanRoutes from './routes/operationPlanRoutes';
import vveRoutes from './routes/vveRoute';
import resourceSummaryRoutes from './routes/resource-summary';
import '../controllers/operationPlanController';
import incidentRoutes from './routes/incidentRoute';
import vesselVisitNotificationsRoutes from './routes/vesselVisitNotificationsRoutes';


export default () => {
  const app = Router();

  userRoutes(app); // attaches /auth and /users
  roleRoutes(app); // attaches /roles
  operationPlanRoutes(app); // attaches /operationPlan
  vveRoutes(app); // attaches /vve
  resourceSummaryRoutes(app); // attaches /resource-summary
  incidentRoutes(app); // attaches /incidents
  vesselVisitNotificationsRoutes(app); // attaches /VesselVisitNotifications and /vessel-visit-notifications

  return app;
};
