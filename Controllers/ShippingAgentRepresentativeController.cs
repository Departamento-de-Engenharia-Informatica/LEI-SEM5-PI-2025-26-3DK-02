using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgentRepresentative;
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

        // PATCH: api/ShippingAgentRepresentative/{id}/name - Update name only
        [HttpPatch("{id}/name")]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> UpdateName(
            Guid id,
            [FromBody] ChangeNameDTO dto)
        {
            try
            {
                var result = await _service.ChangeNameAsync(new ShippingAgentRepresentativeId(id), dto.NewName);
                
                if (result == null)
                    return NotFound();
                
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/ShippingAgentRepresentative/{id}/citizenid - Update citizen ID only
        [HttpPatch("{id}/citizenid")]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> UpdateCitizenId(
            Guid id,
            [FromBody] ChangeCitizenIdDTO dto)
        {
            try
            {
                var result = await _service.ChangeCitizenIdAsync(new ShippingAgentRepresentativeId(id), dto.NewCitizenId);
                
                if (result == null)
                    return NotFound();
                
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/ShippingAgentRepresentative/{id}/nationality - Update nationality only
        [HttpPatch("{id}/nationality")]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> UpdateNationality(
            Guid id,
            [FromBody] ChangeNationalityDTO dto)
        {
            try
            {
                var result = await _service.ChangeCitizenIdAsync(new ShippingAgentRepresentativeId(id), dto.NewNationality);

                if (result == null)
                    return NotFound();

                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // PATCH: api/ShippingAgentRepresentative/{id}/email - Update email only
        [HttpPatch("{id}/email")]
        public async Task<ActionResult<ShippingAgentRepresentativeDTO>> UpdateEmail(
            Guid id,
            [FromBody] ChangeEmailDTO dto)
        {
            try
            {
                var result = await _service.ChangeEmailAsync(new ShippingAgentRepresentativeId(id), dto.NewEmail);
                
                if (result == null)
                    return NotFound();
                
                return Ok(result);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }

        
    }

