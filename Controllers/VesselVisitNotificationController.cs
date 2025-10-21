using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselVisitNotifications;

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


        // GET: api/VesselVisitNotifications
        /*[HttpGet]
        public async Task<ActionResult<IEnumerable<VesselVisitNotificationDto>>> GetAll()
        {
            var list = await _service.GetAllAsync();
            return Ok(list);
        }*/

        // GET: api/VesselVisitNotifications/{id}
        /*[HttpGet("{id}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> GetById(Guid id)
        {
            var notification = await _service.GetByIdAsync(new VesselVisitNotificationID(id));

            if (notification == null)
                return NotFound();

            return Ok(notification);
        }*/

        // POST: api/VesselVisitNotifications
        /*        [HttpPost]
                public async Task<ActionResult<VesselVisitNotificationDto>> Create(CreatingVesselVisitNotificationDTO dto)
                {
                    try
            {
                var notification = await _service.AddAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = notification.Id }, notification);
            }
            catch (DbUpdateException dbEx)
            {
                // Aqui mostramos o erro interno do banco
                return BadRequest(new { Message = dbEx.InnerException?.Message ?? dbEx.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
                }*/

        // DELETE: api/VesselVisitNotifications/{id} (soft delete)
        /*[HttpDelete("{id}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> SoftDelete(Guid id)
        {
            var deleted = await _service.DeleteAsync(new VesselVisitNotificationID(id));

            if (deleted == null)
                return NotFound();

            return Ok(deleted);
        }*/
    }
}
