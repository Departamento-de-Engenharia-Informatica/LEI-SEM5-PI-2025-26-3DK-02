import { Router } from 'express';
import userRoutes from './routes/userRoute';
import roleRoutes from './routes/roleRoute';

export default () => {
  const app = Router();

  userRoutes(app);   // attaches /auth and /users
  roleRoutes(app);   // attaches /roles

  return app;
};
