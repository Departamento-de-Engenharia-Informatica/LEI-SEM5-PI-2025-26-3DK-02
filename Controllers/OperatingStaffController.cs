using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.OperatingStaff;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OperatingStaffController : ControllerBase
    {
        private readonly OperatingStaffService _service;

        public OperatingStaffController(OperatingStaffService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<OperatingStaffDto>>> GetAll([FromQuery] string? filter)
            => Ok(await _service.GetAllAsync(filter));

        [HttpPost]
        public async Task<ActionResult<OperatingStaffDto>> Create(CreatingOperatingStaffDto dto)
            => CreatedAtAction(nameof(GetAll), new { id = dto.MechanographicNumber }, await _service.AddAsync(dto));

        [HttpPut("{id}")]
        public async Task<ActionResult<OperatingStaffDto>> Update(Guid id, UpdatingOperatingStaffDto dto)
        {
            var result = await _service.UpdateAsync(new OperatingStaffId(id), dto);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpPut("{id}/deactivate")]
        public async Task<ActionResult<OperatingStaffDto>> Deactivate(Guid id)
        {
            var result = await _service.DeactivateAsync(new OperatingStaffId(id));
            return result == null ? NotFound() : Ok(result);
        }

        [HttpPut("{id}/reactivate")]
        public async Task<ActionResult<OperatingStaffDto>> Reactivate(Guid id)
        {
            var result = await _service.ReactivateAsync(new OperatingStaffId(id));
            return result == null ? NotFound() : Ok(result);
        }
    }
}
