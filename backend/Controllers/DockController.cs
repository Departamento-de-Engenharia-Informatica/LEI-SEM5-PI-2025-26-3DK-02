using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;
using System.Linq;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DockController : ControllerBase
    {
        private readonly DockService _service;

        public DockController(DockService service)
        {
            _service = service;
        }

        // GET: api/Dock
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DockDTO>>> GetAll()
        {
            var docks = await _service.GetAllAsync();
            return Ok(docks);
        }

        // GET: api/Dock/{id}
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<DockDTO>> GetById(Guid id)
        {
            var dock = await _service.GetByIdAsync(new DockId(id));
            if (dock == null) return NotFound();
            return Ok(dock);
        }

        // GET: api/Dock/ByName/{name}
        [HttpGet("ByName/{name}")]
        public async Task<ActionResult<IEnumerable<DockDTO>>> GetByName(string name)
        {
            var list = await _service.GetByNameAsync(name);
            if (list == null || !list.Any())
                return NotFound();
            return Ok(list);
        }

        // GET: api/Dock/ByVesselType/{vesselTypeId}
        [HttpGet("ByVesselType/{vesselTypeId:guid}")]
        public async Task<ActionResult<IEnumerable<DockDTO>>> GetByVesselType(Guid vesselTypeId)
        {
            var docks = await _service.GetByVesselTypeAsync(new VesselTypeId(vesselTypeId));
            if (docks == null || !docks.Any())
                return NotFound();
            return Ok(docks);
        }

        // GET: api/Dock/ByLocation/{location}
        [HttpGet("ByLocation/{location}")]
        public async Task<ActionResult<IEnumerable<DockDTO>>> GetByLocation(string location)
        {
            var docks = await _service.GetByLocationAsync(location);
            if (docks == null || !docks.Any())
                return NotFound();
            return Ok(docks);
        }

        // POST: api/Dock
        [HttpPost]
        public async Task<ActionResult<DockDTO>> Create([FromBody] CreatingDockDTO dto)
        {
            var dock = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = dock.Id }, dock);
        }

        // ===== UPDATE INDIVIDUAL =====
        [HttpPatch("{id:guid}/Name")]
        public async Task<ActionResult<DockDTO>> UpdateName(Guid id, [FromBody] string name) =>
            Ok(await _service.UpdateNameAsync(new DockId(id), name));

        [HttpPatch("{id:guid}/Location")]
        public async Task<ActionResult<DockDTO>> UpdateLocation(Guid id, [FromBody] string location) =>
            Ok(await _service.UpdateLocationAsync(new DockId(id), location));

        [HttpPatch("{id:guid}/Dimensions")]
        public async Task<ActionResult<DockDTO>> UpdateDimensions(Guid id, [FromBody] DimensionsDTO dto) =>
            Ok(await _service.UpdateDimensionsAsync(new DockId(id), dto.Length, dto.Depth, dto.MaxDraft));

        [HttpPatch("{id:guid}/STSCranes")]
        public async Task<ActionResult<DockDTO>> UpdateSTSCranes(Guid id, [FromBody] StsCranesDTO STSCranes) =>
            Ok(await _service.UpdateSTSCranesAsync(new DockId(id), STSCranes.Number));

        // ===== VESSEL TYPES =====
        [HttpPatch("{id:guid}/AddVesselType/{vesselTypeId:guid}")]
        public async Task<ActionResult<DockDTO>> AddVesselType(Guid id, Guid vesselTypeId) =>
            Ok(await _service.AddVesselTypeAsync(new DockId(id), new VesselTypeId(vesselTypeId)));

        [HttpPatch("{id:guid}/RemoveVesselType/{vesselTypeId:guid}")]
        public async Task<ActionResult<DockDTO>> RemoveVesselType(Guid id, Guid vesselTypeId) =>
            Ok(await _service.RemoveVesselTypeAsync(new DockId(id), new VesselTypeId(vesselTypeId)));


        // PATCH: api/Dock/{id}/ChangeStatus
        [HttpPatch("{id:guid}/ChangeStatus")]
        public async Task<ActionResult<DockDTO>> ChangeStatus(Guid id)
        {
            var dock = await _service.ChangeStatusAsync(new DockId(id));
            if (dock == null) return NotFound();
            return Ok(dock);
        }
        
        // DELETE: api/Docks/5
        [HttpDelete("{id}")]
        public async Task<ActionResult<VesselTypeDto>> Inactivate(Guid id)
        {
            var vt = await _service.DeleteAsync(new DockId(id));
            if (vt == null) return NotFound();
            return Ok(vt);
        }
    }

    public class DimensionsDTO
    {
        public float Length { get; set; }
        public float Depth { get; set; }
        public float MaxDraft { get; set; }
    }
    public class StsCranesDTO
    {
        public int Number{ get; set; }
    }
}
