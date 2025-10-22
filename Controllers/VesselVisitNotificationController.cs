using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselVisitNotifications;
using Microsoft.EntityFrameworkCore; 

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselVisitNotificationsController : ControllerBase
    {
        private readonly VesselVisitNotificationService _service;

        public VesselVisitNotificationsController(VesselVisitNotificationService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<VesselVisitNotificationDto>>> GetAll()
        {
            var list = await _service.GetAllAsync();
            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> GetById(Guid id)
        {
            var notification = await _service.GetByIdAsync(new VesselVisitNotificationID(id));

            if (notification == null)
                return NotFound();

            return Ok(notification);
        }

        [HttpPost]
        public async Task<ActionResult<VesselVisitNotificationDto>> Create([FromBody] CreatingVesselVisitNotificationDTO dto)
        {
            try
            {
                var notification = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = notification.Id }, notification);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (DbUpdateException dbEx)
            {
                return BadRequest(new { Message = dbEx.InnerException?.Message ?? dbEx.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Delete(Guid id)
        {
            var deleted = await _service.DeleteAsync(new VesselVisitNotificationID(id));

            if (deleted == null)
                return NotFound();

            return Ok(deleted);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Update(
            Guid id,
            [FromBody] UpdateVesselVisitNotificationDto dto)
        {
            try
            {
                var notificationId = new VesselVisitNotificationID(id);
                var result = await _service.UpdateAsync(notificationId, dto);
                return Ok(result);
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
}
