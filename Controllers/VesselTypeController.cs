using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselTypesController : ControllerBase
    {
        private readonly VesselTypeService _service;

        public VesselTypesController(VesselTypeService service)
        {
            _service = service;
        }

        // GET: api/VesselTypes?search=container
        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselTypeDto>>> GetAll([FromQuery] string search)
        {
            return await _service.GetAllAsync(search);
        }

        // GET: api/VesselTypes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<VesselTypeDto>> GetById(Guid id)
        {
            var vt = await _service.GetByIdAsync(new VesselTypeId(id));
            if (vt == null) return NotFound();
            return vt;
        }

        // POST: api/VesselTypes
        [HttpPost]
        public async Task<ActionResult<VesselTypeDto>> Create(CreatingVesselTypeDto dto)
        {
            var vt = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = vt.Id }, vt);
        }

        // PUT: api/VesselTypes/5
        [HttpPut("{id}")]
        public async Task<ActionResult<VesselTypeDto>> Update(Guid id, VesselTypeDto dto)
        {
            if (id != dto.Id) return BadRequest();

            try
            {
                var vt = await _service.UpdateAsync(dto);
                if (vt == null) return NotFound();
                return Ok(vt);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // DELETE: api/VesselTypes/5
        [HttpDelete("{id}")]
        public async Task<ActionResult<VesselTypeDto>> Inactivate(Guid id)
        {
            var vt = await _service.InactivateAsync(new VesselTypeId(id));
            if (vt == null) return NotFound();
            return Ok(vt);
        }
    }
}
