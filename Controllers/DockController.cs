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

        // GET: api/Docks
        [HttpGet]
        public async Task<ActionResult<IEnumerable<DockDTO>>> GetAll()
        {
            return await _service.GetAllAsync();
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
        public async Task<ActionResult<DockDTO>> Create(CreatingDockDTO dto)
        {
            var dock = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = dock.Id }, dock);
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
