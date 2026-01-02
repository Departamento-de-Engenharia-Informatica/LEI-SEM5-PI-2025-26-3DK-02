using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Vessels;
using DDDSample1.Infrastructure.Authorization;
using DDDSample1.Domain.Authentication;


namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("api/vessels")]
    public class VesselsController : ControllerBase
    {
        private readonly VesselService _service;

        public VesselsController(VesselService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<List<VesselDto>>> GetAll()
        {
            var vessels = await _service.GetAllAsync();
            return Ok(vessels);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<VesselDto>> GetById(Guid id)
        {
            var vessel = await _service.GetByIMOAsync(new VesselId(id));
            if (vessel == null) return NotFound();
            return Ok(vessel);
        }

        // GET api/vessels/status
		[HttpGet("status")]
		public async Task<IActionResult> GetStatuses()
		{
    		// 1. Vai buscar os navios todos ao serviço (que usa o ToDto que mostraste)
    		var vessels = await _service.GetAllAsync(); 
    
   		   // 2. Cria a lista para enviar para o site
    		var list = vessels.Select(v => new VesselStatusDto
    		{
        		VesselId = v.Id,
        		Status = v.Status // <--- IMPORTANTE: Tem de ser v.Status e não "Waiting"
    		}).ToList();

    		if (!list.Any()) return NotFound();
    		return Ok(list);
		}

        // PUT api/vessels/{id}/status
        [HttpPut("{id}/status")]
        public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateVesselStatusDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.Status))
                return BadRequest("Status is required.");

            // Use service to update domain entity (assume UpdateStatusAsync exists)
            var updated = await _service.UpdateStatusAsync(id, dto.Status);
            if (!updated) return NotFound();

            return NoContent();
        }

        [HttpPost]
        [RoleRequirement(Roles.Admin, Roles.PortOfficer)]
        public async Task<ActionResult<VesselDto>> Create([FromBody] CreatingVesselDto dto)
        {
            var vessel = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = vessel.Id }, vessel);
        }

        [HttpPut("{id}")]
        [RoleRequirement(Roles.Admin, Roles.PortOfficer)]
        public async Task<ActionResult<VesselDto>> Update(string id, [FromBody] VesselDto dto)
        {
            if (id != dto.Id)
                return BadRequest("ID in URL and body must match.");

            var updated = await _service.UpdateAsync(dto);
            if (updated == null) return NotFound();

            return Ok(updated);
        }
    }
}
