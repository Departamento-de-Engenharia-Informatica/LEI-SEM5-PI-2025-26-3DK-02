using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.StorageAreas;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StorageAreasController : ControllerBase
    {
        private readonly StorageAreaService _service;

        public StorageAreasController(StorageAreaService service)
        {
            _service = service;
        }

        // GET: api/StorageAreas
        [HttpGet]
        public async Task<ActionResult<IEnumerable<StorageAreaDto>>> GetAll()
        {
            try
            {
                var storageAreas = await _service.GetAllAsync();
                return Ok(storageAreas);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // GET: api/StorageAreas/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<StorageAreaDto>> GetById(Guid id)
        {
            try
            {
                var storageArea = await _service.GetByIdAsync(new StorageAreaId(id));
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // POST: api/StorageAreas
        [HttpPost]
        public async Task<ActionResult<StorageAreaDto>> Create([FromBody] CreatingStorageAreaDto dto)
        {
            try
            {
                var storageArea = await _service.AddAsync(dto);
                
                return CreatedAtAction(nameof(GetById), new { id = storageArea.Id }, storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // POST: api/StorageAreas/with-docks
        [HttpPost("with-docks")]
        public async Task<ActionResult<StorageAreaDto>> CreateWithServedDocks([FromBody] CreatingStorageAreaWithDocksDto dto)
        {
            try
            {
                var dockIds = dto.ServedDocks?.ConvertAll(id => new DockId(id)) ?? new List<DockId>();
                var storageArea = await _service.AddWithServedDocksAsync(
                    new CreatingStorageAreaDto(dto.Description, dto.Type, dto.Location, dto.MaxCapacityTEU), 
                    dockIds);
                
                return CreatedAtAction(nameof(GetById), new { id = storageArea.Id }, storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PUT: api/StorageAreas/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<StorageAreaDto>> Update(Guid id, [FromBody] StorageAreaDto dto)
        {
            try
            {
                if (id != dto.Id)
                    return BadRequest(new { Message = "ID in route does not match ID in body" });

                var storageArea = await _service.UpdateAsync(dto);
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PUT: api/StorageAreas/{id}/served-docks
        [HttpPut("{id}/served-docks")]
        public async Task<ActionResult<StorageAreaDto>> UpdateServedDocks(Guid id, [FromBody] UpdateServedDocksDto dto)
        {
            try
            {
                var storageArea = await _service.UpdateServedDocksAsync(id, dto.ServedDocks);
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PUT: api/StorageAreas/{id}/dock-distance
        [HttpPut("{id}/dock-distance")]
        public async Task<ActionResult<StorageAreaDto>> AddOrUpdateDockDistance(Guid id, [FromBody] DockDistanceDto dto)
        {
            try
            {
                var storageArea = await _service.AddOrUpdateDockDistanceAsync(id, dto.DockId, dto.DistanceMeters);
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PUT: api/StorageAreas/{id}/occupancy
        [HttpPut("{id}/occupancy")]
        public async Task<ActionResult<StorageAreaDto>> UpdateOccupancy(Guid id, [FromBody] UpdateOccupancyDto dto)
        {
            try
            {
                var storageArea = await _service.UpdateOccupancyAsync(id, dto.NewOccupancy);
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/StorageAreas/{id}/inactivate
        [HttpPatch("{id}/inactivate")]
        public async Task<ActionResult<StorageAreaDto>> Inactivate(Guid id)
        {
            try
            {
                var storageArea = await _service.InactivateAsync(new StorageAreaId(id));
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/StorageAreas/{id}/activate
        [HttpPatch("{id}/activate")]
        public async Task<ActionResult<StorageAreaDto>> Activate(Guid id)
        {
            try
            {
                // Note: You might need to add an Activate method in the service
                var storageArea = await _service.GetByIdAsync(new StorageAreaId(id));
                if (storageArea == null)
                    return NotFound();

                // For activation, you might need to implement this in service
                return Ok(new { Message = "Activation endpoint - implement as needed" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // DELETE: api/StorageAreas/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult<StorageAreaDto>> Delete(Guid id)
        {
            try
            {
                var storageArea = await _service.DeleteAsync(new StorageAreaId(id));
                
                if (storageArea == null)
                    return NotFound();

                return Ok(storageArea);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }

    // DTOs auxiliares para endpoints específicos
    public class CreatingStorageAreaWithDocksDto
    {
        public string Description { get; set; }
        public StorageAreaType Type { get; set; }
        public string Location { get; set; }
        public double MaxCapacityTEU { get; set; }
        public List<Guid> ServedDocks { get; set; }
    }

    public class UpdateServedDocksDto
    {
        public List<Guid> ServedDocks { get; set; }
    }

    public class DockDistanceDto
    {
        public Guid DockId { get; set; }
        public double DistanceMeters { get; set; }
    }

    public class UpdateOccupancyDto
    {
        public double NewOccupancy { get; set; }
    }
}