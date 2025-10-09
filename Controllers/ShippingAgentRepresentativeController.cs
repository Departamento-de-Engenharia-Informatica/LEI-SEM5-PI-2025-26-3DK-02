using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgentRepresentatives;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingAgentRepresentativeController : ControllerBase
    {
        private readonly ShippingAgentRepresentativeService _service;

        public ShippingAgentRepresentativeController(ShippingAgentRepresentativeService service)
        {
            _service = service;
        }

        // GET: api/ShippingAgentRepresentatives
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ShippingAgentRepresentativeDTO>>> GetAll()
        {
            return await _service.GetAllAsync();
        }

        // GET: api/ShippingAgentRepresentatives/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> GetById(Guid id)
        {
            var shippingAgentRepresentative = await _service.GetByIdAsync(new ShippingAgentRepresentativeId(id));
            if (shippingAgentRepresentative == null) return NotFound();
            return shippingAgentRepresentative;
        }

        // POST: api/ShippingAgentRepresentatives
        [HttpPost]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> Create(CreatingShippingAgentRepresentativeDTO dto)
        {
            var shippingAgentRepresentative = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = shippingAgentRepresentative.Id }, shippingAgentRepresentative);
        }

        // DELETE: api/ShippingAgentRepresentatives/5
        [HttpDelete("{id}")]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> Inactivate(Guid id)
        {
            var shippingAgentRepresentative = await _service.InactivateAsync(new ShippingAgentRepresentativeId(id));
            if (shippingAgentRepresentative == null) return NotFound();
            return Ok(shippingAgentRepresentative);
        }
    }
}
