using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.StorageArea;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StorageAreaController : ControllerBase
    {
        private readonly StorageAreaService _service;

        public StorageAreaController(StorageAreaService service)
        {
            _service = service;
        }

        // GET: api/storagearea
        [HttpGet]
        public async Task<ActionResult<IEnumerable<StorageAreaDto>>> GetAll()
        {
            var areas = await _service.GetAllAsync();
            return Ok(areas);
        }

        // GET: api/storagearea/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<StorageAreaDto>> GetById(Guid id)
        {
            var area = await _service.GetByIdAsync(new StorageAreaId(id));

            if (area == null)
                return NotFound();

            return Ok(area);
        }

        // POST: api/storagearea
        [HttpPost]
        public async Task<ActionResult<StorageAreaDto>> Create([FromBody] CreatingStorageAreaDto dto)
        {
            try
            {
                var created = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
        }

        // PATCH: api/storagearea/{id}
        [HttpPatch("{id}")]
        public async Task<ActionResult<StorageAreaDto>> Update(Guid id, [FromBody] UpdatingStorageAreaDto dto)
        {
            if (id != dto.Id)
                return BadRequest(new { Message = "ID in path and body must match." });

            try
            {
                var updated = await _service.UpdateAsync(dto);
                if (updated == null)
                    return NotFound();

                return Ok(updated);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
        }

        // PUT: api/storagearea/{id}/inactivate
        [HttpPut("{id}/inactivate")]
        public async Task<ActionResult<StorageAreaDto>> Inactivate(Guid id)
        {
            try
            {
                var result = await _service.InactivateAsync(new StorageAreaId(id));
                if (result == null)
                    return NotFound();

                return Ok(result);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
        }

        // DELETE: api/storagearea/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult<StorageAreaDto>> Delete(Guid id)
        {
            try
            {
                var result = await _service.DeleteAsync(new StorageAreaId(id));
                if (result == null)
                    return NotFound();

                return Ok(result);
            }
            catch (BusinessRuleValidationException e)
            {
                return BadRequest(new { Message = e.Message });
            }
        }
    }
}
