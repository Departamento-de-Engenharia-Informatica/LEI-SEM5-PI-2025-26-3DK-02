using Microsoft.AspNetCore.Mvc;
using DDDSample1.Infrastructure.Vessels;
using DDDSample1.Infrastructure.Docks;
using DDDSample1.Infrastructure.StorageAreas;
using DDDSample1.Infrastructure.VesselTypes;
using DDDSample1.Infrastructure.VesselVisitNotifications;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.StorageArea;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.VesselVisitNotifications;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("api/port3d")]
    public class Port3DController : ControllerBase
    {
        private readonly IVesselVisitNotificationRepository _vesselRepo;
        private readonly IDockRepository _dockRepo;
        private readonly IStorageAreaRepository _storageRepo;
        private readonly IVesselTypeRepository _vesselTypeRepo;

        public Port3DController(
            IVesselVisitNotificationRepository vesselRepo,
            IDockRepository dockRepo,
            IStorageAreaRepository storageRepo,
            IVesselTypeRepository vesselTypeRepo)
        {
            _vesselRepo = vesselRepo;
            _dockRepo = dockRepo;
            _storageRepo = storageRepo;
            _vesselTypeRepo = vesselTypeRepo;
        }

        // GET api/port3d/vessels/approved
        // Responde a /vessels e /vessels/approved (compatibilidade com várias chamadas no frontend)
        [HttpGet("vessels")]
        [HttpGet("vessels/approved")]
        public async Task<IActionResult> GetApprovedVessels()
        {
            var visits = await _vesselRepo.GetAllWithIncludesAsync();

            var approvedVessels = visits
                .Where(vv => vv.Status == "Approved")
                // manter a referência à visita (vv) para expor status/timestamp por navio
                .SelectMany(vv => vv.vessels.Select(v => new {
                    id = v.Id.AsGuid(),
                    name = v.Name,
                    operatorName = v.OperatorName,
                    vesselType = v.Type != null
                        ? new {
                            name = v.Type.Name,
                            maxRows = v.Type.MaxRows,
                            maxBays = v.Type.MaxBays,
                            maxTiers = v.Type.MaxTiers,
                            allowDocks = v.Type.AllowDocks.Select(d => new {
                                name = d.Name,
                                length = d.Length,
                                maxDraft = d.MaxDraft
                            }).ToList()
                        }
                        : null,
                    // Campos adicionados para o frontend Port3D
                    operationalStatus = vv.Status ?? "APPROVED",
                    loading_progress = 0, // campo não modelado atualmente — default 0
                    updated_at = vv.CreatedAt
                }))
                .ToList();

            return Ok(approvedVessels);
        }

        // Novo endpoint para polling de status
        [HttpGet("vessels/status")]
        public async Task<IActionResult> GetVesselStatuses()
        {
            var visits = await _vesselRepo.GetAllWithIncludesAsync();

            var statuses = visits
                .Where(vvn => vvn.Status == "Approved")
                .SelectMany(vvn => vvn.vessels.Select(v => new {
                    vesselId = v.Id.AsGuid(),
                    status = vvn.Status ?? "APPROVED",
                    progress = 0,
                    timestamp = vvn.CreatedAt
                }))
                .ToList();

            return Ok(statuses);
        }

        // GET api/port3d/docks
        [HttpGet("docks")]
        public async Task<IActionResult> GetDocks()
        {
            var docksData = await _dockRepo.GetAllAsync(); 
            var docks = docksData.Select(d => new
            {
                id = d.Id.AsGuid(),
                name = d.Name,
                length = d.Length,
                depth = d.Depth,
                maxDraft = d.MaxDraft,
                stsCranes = d.STSCranes
            }).ToList();

            return Ok(docks);
        }

        // GET api/port3d/storageareas
        [HttpGet("storageareas")]
        public async Task<IActionResult> GetStorageAreas()
        {
            var areasData = await _storageRepo.GetAllAsync();
            var areas = areasData.Select(a => new
            {
                id = a.Id.AsGuid(),
                location = a.Location,
                code = a.Code,
                description = a.Description,
                type = a.Type.ToString(),
                maxCapacityTEU = a.MaxCapacityTEU,
                currentOccupancyTEU = a.CurrentOccupancyTEU
            }).ToList();
            
            return Ok(areas);
        }
    }
}
