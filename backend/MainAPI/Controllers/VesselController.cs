using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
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
        
        [HttpGet("status/{status}")]
        public async Task<ActionResult<List<VesselDto>>> GetByStatusAsync(string status)
        {
            var vessels = await _service.GetByStatusAsync(status);
            return Ok(vessels);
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
