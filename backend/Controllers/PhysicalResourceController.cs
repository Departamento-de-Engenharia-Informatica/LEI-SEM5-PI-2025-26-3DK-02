using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.PhysicalResources;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PhysicalResourceController : ControllerBase
    {
        private readonly PhysicalResourceService _service;

        public PhysicalResourceController(PhysicalResourceService service)
        {
            _service = service;
        }

        // GET: api/PhysicalResource
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PhysicalResourceDto>>> GetAll()
        {
            var list = await _service.GetAllAsync();
            return Ok(list);
        }

        // GET: api/PhysicalResource/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<PhysicalResourceDto>> GetById(Guid id)
        {
            var resource = await _service.GetByIdAsync(new PhysicalResourceId(id));
            if (resource == null) return NotFound();
            return Ok(resource);
        }

        // POST: api/PhysicalResource
        [HttpPost]
        public async Task<ActionResult<PhysicalResourceDto>> Create(CreatingPhysicalResourceDto dto)
        {
            try
            {
                var resource = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = resource.Id }, resource);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PUT: api/PhysicalResource/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<PhysicalResourceDto>> Update(Guid id, UpdatingPhysicalResourceDto dto)
        {
            if (id != dto.Id)
                return BadRequest("Mismatched resource ID.");

            try
            {
                var updated = await _service.UpdateAsync(dto);
                if (updated == null)
                    return NotFound();

                return Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/PhysicalResource/{id}/deactivate
        [HttpPatch("{id}/deactivate")]
        public async Task<ActionResult<PhysicalResourceDto>> Deactivate(Guid id)
        {
            var result = await _service.DeactivateAsync(new PhysicalResourceId(id));
            if (result == null) return NotFound();
            return Ok(result);
        }

        // PATCH: api/PhysicalResource/{id}/activate
        [HttpPatch("{id}/activate")]
        public async Task<ActionResult<PhysicalResourceDto>> Activate(Guid id)
        {
            var result = await _service.ActivateAsync(new PhysicalResourceId(id));
            if (result == null) return NotFound();
            return Ok(result);
        }

        // GET: api/PhysicalResource/search?code=...&type=...&status=...
        [HttpGet("search")]
        public async Task<ActionResult<IEnumerable<PhysicalResourceDto>>> Search(
            [FromQuery] string? code,
            [FromQuery] string? description,
            [FromQuery] string? type,
            [FromQuery] string? status)
        {
            var results = await _service.SearchAsync(code, description, type, status);
            return Ok(results);
        }
    }
}
