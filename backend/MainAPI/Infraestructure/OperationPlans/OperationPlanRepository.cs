using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.OperationPlans;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1.Infrastructure.OperationPlans
{
    public class OperationPlanRepository : BaseRepository<OperationPlan, OperationPlanId>, IOperationPlanRepository
    {
        private readonly DDDSample1DbContext _context;
        private readonly DbSet<OperationPlan> _dbSet;

        public OperationPlanRepository(DDDSample1DbContext context) : base(context.Set<OperationPlan>())
        {
            _context = context;
            _dbSet = context.Set<OperationPlan>();
        }

        public async Task<OperationPlan> FindByVvnIdAsync(Guid vvnId)
        {
            return await _dbSet.FirstOrDefaultAsync(op => EF.Property<Guid>(op, "VvnId") == vvnId);
        }

        public async Task<List<OperationPlan>> FindByDateAsync(DateTime date)
        {
            // Assumes PlanData or related VVN contains date; we'll match by VVN's ETA/ArrivalDate via join
            // Simple approach: find VVN ids for that date and then find operation plans for those VVNs
            var vvnIds = await _context.VesselVisitNotifications
                .Where(v => v.ETA.Date == date.Date || v.ETD.Date == date.Date)
                .Select(v => v.Id.AsGuid())
                .ToListAsync();

            return await _dbSet.Where(op => vvnIds.Contains(EF.Property<Guid>(op, "VvnId"))).ToListAsync();
        }
    }
}
