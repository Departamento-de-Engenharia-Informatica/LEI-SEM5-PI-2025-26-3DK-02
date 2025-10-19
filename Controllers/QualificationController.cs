using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Qualifications;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class QualificationController : ControllerBase
    {
        private readonly QualificationService _service;

        public QualificationController(QualificationService service)
        {
            _service = service;
        }

        // GET: api/Qualification?search=engineer
        [HttpGet]
        public async Task<ActionResult<IEnumerable<QualificationDto>>> GetAll([FromQuery] string search)
        {
            return await _service.GetAllAsync(search);
        }

        // GET: api/Qualification/5
        [HttpGet("{id}")]
        public async Task<ActionResult<QualificationDto>> GetById(Guid id)
        {
            var qualification = await _service.GetByIdAsync(new QualificationCode(id));
            if (qualification == null) return NotFound();
            return qualification;
        }

        // POST: api/Qualification
        [HttpPost]
        public async Task<ActionResult<QualificationDto>> Create(CreatingQualificationDto dto)
        {
            var qualification = await _service.AddAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = qualification.Id }, qualification);
        }

        // PUT: api/Qualification/5
        [HttpPut("{id}")]
        public async Task<ActionResult<QualificationDto>> Update(Guid id, QualificationDto dto)
        {
            if (id != dto.Id) return BadRequest();

            try
            {
                var qualification = await _service.UpdateAsync(dto);
                if (qualification == null) return NotFound();
                return Ok(qualification);
            }
            catch (BusinessRuleValidationException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }
}