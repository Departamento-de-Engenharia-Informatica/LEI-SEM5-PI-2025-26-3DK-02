using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.Shared;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ShippingAgentController : ControllerBase
    {
        private readonly ShippingAgentService _service;

        public ShippingAgentController(ShippingAgentService service)
        {
            _service = service;
        }


        // GET all Shipping Agents
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ShippingAgentDto>>> GetAll()
        {
            try
            {
                var list = await _service.GetAllAsync();
                return Ok(list);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }

        // GET Shipping Agent by ID
        [HttpGet("{id}")]
        public async Task<ActionResult<ShippingAgentDto>> GetById(Guid id)
        {
            try
            {
                var agent = await _service.GetByIdAsync(new ShippingAgentId(id));

                if (agent == null)
                    return NotFound(new { Message = "Shipping Agent not found." });

                return Ok(agent);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }


        // POST - Register a new Shipping Agent
        [HttpPost("register")]
        public async Task<ActionResult<ShippingAgentDto>> RegisterShippingAgent([FromBody] CreatingShippingAgentDto dto)
        {
            try
            {
                var created = await _service.RegisterAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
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

        // PUT - Inactivate a Shipping Agent
        [HttpPut("{id}/inactivate")]
        public async Task<ActionResult<ShippingAgentDto>> Inactivate(Guid id)
        {
            try
            {
                var updated = await _service.InactivateAsync(new ShippingAgentId(id));

                if (updated == null)
                    return NotFound(new { Message = "Shipping Agent not found." });

                return Ok(updated);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Message = ex.Message });
            }
        }
    }
}
