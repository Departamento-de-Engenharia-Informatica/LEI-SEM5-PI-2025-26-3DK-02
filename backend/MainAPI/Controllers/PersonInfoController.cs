using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PersonInfoController : ControllerBase
    {
        private readonly PersonInfoService _service;

        public PersonInfoController(PersonInfoService service)
        {
            _service = service;
        }

        // ----------------------------------------------------------
        // GET: api/PersonInfo
        // ----------------------------------------------------------
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PersonInfoDto>>> GetAll()
        {
            var list = await _service.GetAllAsync();
            return Ok(list);
        }

        // ----------------------------------------------------------
        // GET: api/PersonInfo/{id}
        // ----------------------------------------------------------
        [HttpGet("{id}")]
        public async Task<ActionResult<PersonInfoDto>> GetById(string id)
        {
            var person = await _service.GetByIdAsync(id);

            if (person == null)
                return NotFound($"PersonInfo with ID '{id}' not found.");

            return Ok(person);
        }

        // ----------------------------------------------------------
        // POST: api/PersonInfo
        // ----------------------------------------------------------
        [HttpPost]
        public async Task<ActionResult<PersonInfoDto>> Create(CreatePersonInfoDto dto)
        {
            if (dto == null)
                return BadRequest("DTO cannot be null.");

            var created = await _service.CreateAsync(dto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = created.CitizenId },
                created
            );
        }

        // ----------------------------------------------------------
        // PUT: api/PersonInfo/{id}
        // ----------------------------------------------------------
        [HttpPut("{id}")]
        public async Task<ActionResult<PersonInfoDto>> Update(string id, UpdatePersonInfoDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);

            if (updated == null)
                return NotFound($"PersonInfo with ID '{id}' not found.");

            return Ok(updated);
        }

        // ----------------------------------------------------------
        // DELETE: api/PersonInfo/{id}
        // ----------------------------------------------------------
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(string id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return NotFound($"PersonInfo with ID '{id}' not found.");

            return NoContent();
        }
    }
}
