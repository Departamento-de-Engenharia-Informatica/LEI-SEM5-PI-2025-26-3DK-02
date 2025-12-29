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
            // ETA/ETD are stored as strings in the VVN entity, so EF cannot translate .Date
            // into SQL. Load the VVNs into memory and filter by parsed dates, then
            // find operation plans that reference those VVN ids.
            var vvns = await _context.VesselVisitNotifications.ToListAsync();
            var vvnIds = vvns
                .Where(v => {
                    if (string.IsNullOrWhiteSpace(v.ETA) && string.IsNullOrWhiteSpace(v.ETD)) return false;
                    DateTime etaParsed, etdParsed;
                    var matchEta = DateTime.TryParse(v.ETA, out etaParsed) && etaParsed.Date == date.Date;
                    var matchEtd = DateTime.TryParse(v.ETD, out etdParsed) && etdParsed.Date == date.Date;
                    return matchEta || matchEtd;
                })
                .Select(v => v.Id.AsGuid())
                .ToList();

            return await _dbSet.Where(op => vvnIds.Contains(EF.Property<Guid>(op, "VvnId"))).ToListAsync();
        }
    }
}
