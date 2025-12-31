import { Router } from 'express';
import { Container } from 'typedi';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  // Mount both common forms to be tolerant of client casing
  app.use('/VesselVisitNotifications', route);
  app.use('/vessel-visit-notifications', route);

  route.get('/missing', async (req, res, next) => {
    try {
      const start = req.query.start as string | undefined;
      const end = req.query.end as string | undefined;

      const vveRepo = Container.get(config.repos.vve.name) as any;
      const opRepo = Container.get(config.repos.operationPlan.name) as any;

      const allVves = await vveRepo.findAll();

      // Helper to get date string YYYY-MM-DD
      const dateOf = (d: Date) => new Date(d).toISOString().slice(0,10);

      const filtered = allVves.filter(v => {
        if (!v || !v.props || !v.props.actualArrivalTime) return false;
        if (start) {
          const ds = dateOf(new Date(v.props.actualArrivalTime));
          if (ds < start) return false;
        }
        if (end) {
          const ds = dateOf(new Date(v.props.actualArrivalTime));
          if (ds > end) return false;
        }
        return true;
      });

      const missing: any[] = [];

      for (const vve of filtered) {
        const vvnId = vve.vvnId || vve.props?.vvnId;
        if (!vvnId) continue;

        const plan = await opRepo.findByVvnId(vvnId);
        if (plan) continue; // has a plan

        // Map to expected DTO shape used by frontend (best-effort)
        missing.push({
          id: vvnId,
          eta: vve.actualArrivalTime ? new Date(vve.actualArrivalTime).toISOString() : undefined,
          etd: undefined,
          vesselsDto: [{ name: vve.vesselIdentifier || vve.props?.vesselIdentifier }],
          shippingAgentRepresentativeId: undefined,
          status: vve.status || vve.props?.status,
          assignedDockId: vve.plannedDockId || vve.props?.plannedDockId || vve.actualDockId || vve.props?.actualDockId
        });
      }

      return res.status(200).json(missing);
    } catch (err) {
      return next(err);
    }
  });

};

