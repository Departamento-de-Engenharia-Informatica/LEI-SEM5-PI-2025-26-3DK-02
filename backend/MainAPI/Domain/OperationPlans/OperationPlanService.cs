using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselVisitNotifications;
using System.Text.Json;

namespace DDDSample1.Domain.OperationPlans
{
    public class OperationPlanService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IOperationPlanRepository _opRepo;
        private readonly IVesselVisitNotificationRepository _vvnRepo;
        private readonly VesselVisitNotificationService _vvnService;

        public OperationPlanService(
            IUnitOfWork unitOfWork,
            IOperationPlanRepository opRepo,
            IVesselVisitNotificationRepository vvnRepo,
            VesselVisitNotificationService vvnService)
        {
            _unitOfWork = unitOfWork;
            _opRepo = opRepo;
            _vvnRepo = vvnRepo;
            _vvnService = vvnService;
        }

        public async Task<List<VesselVisitNotificationDto>> GetMissingVVNsAsync(DateTime? start, DateTime? end)
        {
            // Use the service's DTO mapping to get DTOs and avoid depending on a non-existent ToDto() on the domain entity.
            var allDtos = await _vvnService.GetAllAsync();

            // Filter by optional start/end dates (ETA/ETD parsing). Use LINQ-to-Objects (AsEnumerable)
            // so we can use TryParse and statement-bodied lambdas without expression-tree restrictions.
            var filtered = allDtos.AsEnumerable();
            if (start.HasValue)
            {
                filtered = filtered.Where(d => {
                    if (DateTime.TryParse(d.ETA, out var etaDt)) return etaDt.Date >= start.Value.Date;
                    if (DateTime.TryParse(d.ETD, out var etdDt)) return etdDt.Date >= start.Value.Date;
                    return false;
                });
            }
            if (end.HasValue)
            {
                filtered = filtered.Where(d => {
                    if (DateTime.TryParse(d.ETA, out var etaDt)) return etaDt.Date <= end.Value.Date;
                    if (DateTime.TryParse(d.ETD, out var etdDt)) return etdDt.Date <= end.Value.Date;
                    return false;
                });
            }

            var result = new List<VesselVisitNotificationDto>();
            foreach (var dto in filtered)
            {
                if (!Guid.TryParse(dto.Id, out var dtoGuid)) continue;
                var op = await _opRepo.FindByVvnIdAsync(dtoGuid);
                if (op == null)
                {
                    result.Add(dto);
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
                var planData = JsonSerializer.Serialize(new {
                    generated = true,
                    vvnId = vvn.Id.AsString(),
                    algorithm = algorithmId
                });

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
