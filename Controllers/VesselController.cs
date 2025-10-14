using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Vessels;
using Microsoft.AspNetCore.Mvc;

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

        // GET: api/vessels?search=MSC
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselDto>>> GetAll([FromQuery] string search = null)
        {
            var vessels = await _service.GetAllAsync(search);
            return Ok(vessels);
        }

        // GET: api/vessels/{imo}
        [HttpGet("{imo}")]
        public async Task<ActionResult<VesselDto>> GetByIMO(string imo)
        {
            var vessel = await _service.GetByIMOAsync(imo);
            if (vessel == null)
                return NotFound();

            return Ok(vessel);
        }

        // POST: api/vessels
        [HttpPost]
        public async Task<ActionResult<VesselDto>> Create([FromBody] CreatingVesselDto dto)
        {
            var vessel = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetByIMO), new { imo = vessel.IMO }, vessel);
        }

        // PUT: api/vessels/{imo}
        [HttpPut("{imo}")]
        public async Task<ActionResult<VesselDto>> Update(string imo, [FromBody] VesselDto dto)
        {
            if (imo != dto.IMO)
                return BadRequest("IMO in URL and body must match.");

            var updatedVessel = await _service.UpdateAsync(dto);
            if (updatedVessel == null)
                return NotFound();

            return Ok(updatedVessel);
        }
    }
}
