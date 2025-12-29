using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Domain.OperationPlans
{
    public class OperationPlanService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IOperationPlanRepository _opRepo;
        private readonly IVesselVisitNotificationRepository _vvnRepo;

        public OperationPlanService(
            IUnitOfWork unitOfWork,
            IOperationPlanRepository opRepo,
            IVesselVisitNotificationRepository vvnRepo)
        {
            _unitOfWork = unitOfWork;
            _opRepo = opRepo;
            _vvnRepo = vvnRepo;
        }

        public async Task<List<VesselVisitNotificationDto>> GetMissingVVNsAsync(DateTime? start, DateTime? end)
        {
            var all = await _vvnRepo.GetAllWithIncludesAsync();
            var filtered = all.AsQueryable();
            if (start.HasValue)
                filtered = filtered.Where(v => DateTime.Parse(v.ETA).Date >= start.Value.Date);
            if (end.HasValue)
                filtered = filtered.Where(v => DateTime.Parse(v.ETA).Date <= end.Value.Date);

            var result = new List<VesselVisitNotificationDto>();
            foreach (var v in filtered)
            {
                var op = await _opRepo.FindByVvnIdAsync(v.Id.AsGuid());
                if (op == null)
                {
                    result.Add(v.ToDto());
                }
            }
            return result;
        }

        public async Task<List<OperationPlanCreatedDto>> RegeneratePlansForDateAsync(DateTime date, string algorithmId, string authorId, bool overwrite)
        {
            // Get VVNs for that date (by ETA/ETD)
            var vvns = (await _vvnRepo.GetAllWithIncludesAsync())
                .Where(v => DateTime.Parse(v.ETA).Date == date.Date || DateTime.Parse(v.ETD).Date == date.Date)
                .ToList();

            if (!vvns.Any()) return new List<OperationPlanCreatedDto>();

            var created = new List<OperationPlanCreatedDto>();

            foreach (var vvn in vvns)
            {
                var existing = await _opRepo.FindByVvnIdAsync(vvn.Id.AsGuid());
                if (existing != null && !overwrite)
                {
                    throw new BusinessRuleValidationException($"Operation Plan exists for VVN {vvn.Id} and overwrite not allowed.");
                }

                // Generate a simple placeholder plan. Integration with real scheduler should replace this.
                var planData = $"{\"generated\":true, \"vvnId\": \"{vvn.Id.AsString()}\", \"algorithm\": \"{algorithmId}\"}";

                if (existing != null && overwrite)
                {
                    existing.UpdatePlan(planData, authorId, algorithmId);
                }
                else
                {
                    var op = new OperationPlan(vvn.Id.AsGuid(), planData, authorId, algorithmId);
                    await _opRepo.AddAsync(op);
                }

                created.Add(new OperationPlanCreatedDto
                {
                    VvnId = vvn.Id.AsString(),
                    Algorithm = algorithmId,
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = authorId
                });
            }

            await _unitOfWork.CommitAsync();
            return created;
        }
    }

    public class OperationPlanCreatedDto
    {
        public string VvnId { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; }
        public string Algorithm { get; set; }
    }
}

