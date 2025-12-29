using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.OperationPlans;
using Microsoft.EntityFrameworkCore; 

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VesselVisitNotificationsController : ControllerBase
    {
        private readonly VesselVisitNotificationService _service;
        private readonly OperationPlanService _opService;

        public VesselVisitNotificationsController(VesselVisitNotificationService service, OperationPlanService opService)
        {
            _service = service;
            _opService = opService;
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

        [HttpGet("status/{status}")]
        public async Task<ActionResult<IEnumerable<VesselVisitNotificationDto>>> GetSubmitted(string status)
        {
            var list = await _service.GetByStatus(status);
            return Ok(list);
        }

        [HttpGet("representative/{representativeId}/status")]
        public async Task<ActionResult<List<VesselVisitNotificationStatusDto>>> GetStatusByRepresentativeId(Guid representativeId)
        {
            try
            {
                var list = await _service.GetAllStatusByRepresentativeId(representativeId);
                return Ok(list);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpGet("status/all")]
        public async Task<ActionResult<List<VesselVisitNotificationStatusDto>>> GetAllStatuses()
        {
            var statuses = await _service.GetAllStatuses();
            return Ok(statuses);
        }


        [HttpGet("vessels/{vesselId}")]
        public async Task<ActionResult<List<VesselVisitNotificationDto>>> GetByVesselId(Guid vesselId)
        {
            var notifications = await _service.GetVesselVisitNotificationsByVesselIdAsync(vesselId);
            return Ok(notifications);
        }

        [HttpGet("representatives/{representativeId}")]
        public async Task<ActionResult<List<VesselVisitNotificationDto>>> GetByRepresentativeId(Guid representativeId)
        {
            var notifications = await _service.GetVesselVisitNotificationsByRepresentativeIdAsync(representativeId);
            return Ok(notifications);
        }

        [HttpGet("timeframe")]
        public async Task<ActionResult<List<VesselVisitNotificationDto>>> GetByTimeFrame(DateTime start, DateTime end)
        {
            var notifications = await _service.GetVesselVisitNotificationsByTimeFrameAsync(start, end);
            return Ok(notifications);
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
        
        [HttpPut("{id}/etaetd")]
        public async Task<ActionResult<VesselVisitNotificationDto>> UpdateETAETD(
            Guid id, 
            [FromBody] UpdateETAETDDTO dto)
        {
            try
            {
                var updated = await _service.UpdateETAETDAsync(id, dto.ETA, dto.ETD);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }


        [HttpPut("{id}/special-instructions")]
        public async Task<ActionResult<VesselVisitNotificationDto>> UpdateSpecialInstructions(Guid id, [FromBody] string instructions)
        {
            try
            {
                var updated = await _service.UpdateSpecialInstructionsAsync(id, instructions);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPut("{id}/toggle-dangerous-cargo")]
        public async Task<ActionResult<VesselVisitNotificationDto>> ToggleDangerousCargo(Guid id)
        {
            try
            {
                var updated = await _service.ToggleDangerousCargoAsync(id);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        
        [HttpPost("{id}/cargo-manifests")]
        public async Task<ActionResult<VesselVisitNotificationDto>> AddCargoManifest(Guid id, [FromBody] CargoManifestDto dto)
        {
            try
            {
                var updated = await _service.AddCargoManifestAsync(id, dto);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpDelete("{id}/cargo-manifests/{type}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> RemoveCargoManifest(Guid id,string type)
        {
            try
            {
                var updated = await _service.RemoveCargoManifestAsync(id, type);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        
        [HttpPut("{id}/submit")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Submit(Guid id)
        {
            try
            {
                var updated = await _service.SubmitVesselVisitAsync(id);
                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        
        [HttpPost("{id}/approve")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Approve(Guid id, [FromBody] ApproveVesselVisitNotificationDTO dto)
        {
            try
            {
                var result = await _service.ApproveAsync(id, dto);
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpPost("{id}/reject")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Reject(Guid id, [FromBody] RejectVesselVisitNotificationDTO dto)
        {
            try
            {
                var result = await _service.RejectAsync(id, dto);
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        
        [HttpPost("{id}/reviewRejected")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Review(Guid id)
        {
            try
            {
                var result = await _service.SetRejectedToInProcess(id);
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        
        // DELETE: api/Docks/5
        [HttpDelete("{id}")]
        public async Task<ActionResult<VesselVisitNotificationDto>> Inactivate(Guid id)
        {
            var vt = await _service.DeleteAsync(new VesselVisitNotificationID(id));
            if (vt == null) return NotFound();
            return Ok(vt);
        }
        
        [HttpGet("prolog")]
        public async Task<ActionResult> GetVesselsToSchedule([FromQuery] DateTime start, [FromQuery] DateTime end)
        {
            // Chama o método do service que retorna fatos Prolog + warnings
            var result = await _service.GetVesselsForPrologWithWarningsAsync(start, end);

            // Retorna JSON apenas para testar visualmente
            return Ok(result);
        }
        
        [HttpGet("missing")]
        public async Task<ActionResult<IEnumerable<VesselVisitNotificationDto>>> GetMissing([FromQuery] DateTime? start, [FromQuery] DateTime? end)
        {
            try
            {
                var list = await _opService.GetMissingVVNsAsync(start, end);
                return Ok(list);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }
    }    
    
    public class UpdateETAETDDTO
    {
        public string ETA { get; set; }
        public string ETD { get; set; }
    }

}
