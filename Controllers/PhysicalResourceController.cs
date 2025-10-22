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

        // POST: api/PhysicalResource
        [HttpPost]
        public async Task<ActionResult<PhysicalResourceDto>> Create(CreatingPhysicalResourceDto dto)
        {
            try
            {
                var resource = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetAll), new { id = resource.Id }, resource);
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
    }
}