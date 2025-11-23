using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.Authentication;
using DDDSample1.Domain.Shared;
using Microsoft.AspNetCore.Authorization;
using DDDSample1.Infrastructure.Authorization;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly UserService _service;

        public UserController(UserService service)
        {
            _service = service;
        }

        // GET: api/user/users
        [HttpGet("users")]
        [RoleRequirement(Roles.Admin)]
        public async Task<IActionResult> GetAllUsers()
        {
            try
            {
                var users = await _service.GetAllUsersAsync(); 
                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // PUT: api/user/users/{email}/activate-by-email
        [HttpPut("users/{email}/activate-by-email")]
        [AllowAnonymous]
        public async Task<IActionResult> ActivateByEmail(string email)
        {
            try
            {
                await _service.ActivateUserByEmailAsync(Uri.UnescapeDataString(email)); 
                return NoContent();
            }
            catch (ArgumentException ae)
            {
                return BadRequest(ae.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // PUT: api/user/deactivate
        [HttpPut("deactivate")]
        [RoleRequirement(Roles.Admin)]
        public async Task<IActionResult> Deactivate([FromQuery] string email) 
        {
            try
            {
                await _service.DeactivateUserAsync(Uri.UnescapeDataString(email));
                return NoContent();
            }
            catch (ArgumentException ae)
            {
                return BadRequest(ae.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // PUT: api/user/users/{email}/role
        [HttpPut("users/{email}/role")]
        [RoleRequirement(Roles.Admin)]
        public async Task<IActionResult> ChangeRole(string email, [FromBody] UserService.UpdateRoleDTO request)
        {
            try
            {
                await _service.ChangeUserRoleAsync(Uri.UnescapeDataString(email), request); 
                return NoContent();
            }
            catch (ArgumentException ae)
            {
                return BadRequest(ae.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // POST: api/user/create
        [HttpPost("create")]
        [RoleRequirement(Roles.Admin)]
        public async Task<IActionResult> CreateUser([FromBody] CreateUserRequest request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Name))
                return BadRequest("Dados do utilizador inválidos.");

            try
            {
                var newUser = await _service.CreateUserAsync(request.Email, request.Name, request.Foto);
                return CreatedAtAction(nameof(GetAllUsers), new { email = newUser.Email }, newUser);
            }
            catch (ArgumentException ae)
            {
                return BadRequest(ae.Message);
            }
            catch (Exception ex)
            {
                return StatusCode(500, ex.Message);
            }
        }

        // PUT: api/user/activate-with-token
        [HttpPut("activate-with-token")]
        [AllowAnonymous]
        public async Task<IActionResult> ActivateWithToken([FromQuery] string token)
        {
            try
            {
                var url = await _service.ActivateUserWithTokenAsync(token);   
                return Redirect(url);
            }
            catch (Exception ex)
            {
                return BadRequest("Token inválido ou utilizador não encontrado.");
            }
        }

        public class CreateUserRequest
        {
            public string Email { get; set; }
            public string Name { get; set; }
            public string Foto { get; set; }
        }

        public class ActivateWithTokenRequest
        {
            public string Token { get; set; }
        }
    }
}