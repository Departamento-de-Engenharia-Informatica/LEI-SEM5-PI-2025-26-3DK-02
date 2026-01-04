using System;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using DDDSample1.Domain.Authentication;
using DDDSample1.Application.DataRights;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("api/data-rights")]
    public class DataRightsController : ControllerBase
    {
        private readonly DataRightsService _dataRightsService;

        public DataRightsController(DataRightsService dataRightsService)
        {
            _dataRightsService = dataRightsService;
        }

        // Exportar Dados
        [HttpGet("export")]
        public async Task<IActionResult> ExportMyData([FromQuery] string email)
        {
            if (string.IsNullOrEmpty(email)) return BadRequest(new { error = "Email é obrigatório." });

            var data = await _dataRightsService.GetUserDataForExportAsync(new AppUserId(email));
            if (data == null) return NotFound(new { error = "Utilizador não encontrado." });

            var jsonBytes = System.Text.Encoding.UTF8.GetBytes(System.Text.Json.JsonSerializer.Serialize(data));
            return File(jsonBytes, "application/json", $"meus_dados_{DateTime.UtcNow:yyyyMMdd}.json");
        }

        // Retificar Dados
        [HttpPut("rectify")]
        public async Task<IActionResult> RectifyData([FromBody] RectifyDataRequest request)
        {
            if (string.IsNullOrEmpty(request.Email)) return BadRequest(new { error = "Email é obrigatório." });

            var updatedUser = await _dataRightsService.UpdateUserDataAsync(
                new AppUserId(request.Email),
                request.Name,
                request.Foto
            );

            if (updatedUser == null) return BadRequest(new { error = "Não foi possível atualizar os dados." });

            return Ok(new
            {
                message = "Os seus dados foram atualizados com sucesso.",
                data = updatedUser
            });
        }

        // Eliminar Conta
        [HttpDelete("delete-account")]
        public async Task<IActionResult> DeleteAccount([FromQuery] string email)
        {
            if (string.IsNullOrEmpty(email)) return BadRequest(new { error = "Email é obrigatório." });

            var success = await _dataRightsService.DeleteUserDataAsync(new AppUserId(email));
            if (!success) return BadRequest(new { error = "O processo de eliminação falhou." });

            return Ok(new { message = "A sua conta foi anonimizada com sucesso." });
        }

        // Obter Histórico
        [HttpGet("my-history")]
        public async Task<IActionResult> GetMyRequestHistory([FromQuery] string email)
        {
            if (string.IsNullOrEmpty(email)) return BadRequest(new { error = "Email é obrigatório." });

            var history = await _dataRightsService.GetUserHistoryAsync(new AppUserId(email));
            return Ok(history);
        }

        // Auditoria Admin
        [HttpGet("admin/logs")]
        [Authorize(Roles = "Admin")]
        public Task<IActionResult> GetAllAuditLogs()
        {
            return Task.FromResult<IActionResult>(Ok());
        }
    }

    public class RectifyDataRequest
    {
        public string Email { get; set; } = "";
        public string Name { get; set; } = "";
        public string Foto { get; set; } = "";
    }
}
