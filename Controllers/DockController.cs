using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.Shared;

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

        // GET: api/Docks?search=container
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DockDTO>>> GetAll([FromQuery] string search)
        {
            return await _service.GetAllAsync(search);
        }

        // GET: api/Docks/5
        [HttpGet("{id}")]
        public async Task<ActionResult<DockDTO>> GetById(Guid id)
        {
            var dock = await _service.GetByIdAsync(new DockId(id));
            if (dock == null) return NotFound();
            return dock;
        }

        // POST: api/Docks
        [HttpPost]
        public async Task<ActionResult<DockDTO>> Create(DockDTO dto)
        {
            var dock = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = dock.Id }, dock);
        }

        // PUT: api/Docks/5
        [HttpPut("{id}")]
        public async Task<ActionResult<DockDTO>> Update(Guid id, DockDTO dto)
        {
            if (id != dto.Id) return BadRequest();

            try
            {
                var dock = await _service.UpdateAsync(dto);
                if (dock == null) return NotFound();
                return Ok(dock);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // DELETE: api/Docks/5
        [HttpDelete("{id}")]
        public async Task<ActionResult<DockDTO>> Inactivate(Guid id)
        {
            var dock = await _service.InactivateAsync(new DockId(id));
            if (dock == null) return NotFound();
            return Ok(dock);
        }
    }
}
