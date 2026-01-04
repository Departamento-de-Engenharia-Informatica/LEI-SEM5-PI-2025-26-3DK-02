using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using DDDSample1.Domain.Authentication;
using DDDSample1.Application.DataRights; 

namespace DDDSample1.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/data-rights")]
    public class DataRightsController : ControllerBase
    {
        private readonly DataRightsService _dataRightsService;

        public DataRightsController(DataRightsService dataRightsService)
        {
            _dataRightsService = dataRightsService;
        }

        // 1. Exportar Dados (Download JSON) - Direito de Acesso e Portabilidade
        [HttpGet("export")]
        public async Task<IActionResult> ExportMyData()
        {
            var userEmail = User.Identity?.Name; 
            if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

            var data = await _dataRightsService.GetUserDataForExportAsync(new AppUserId(userEmail));
            
            if (data == null) return NotFound(new { error = "Utilizador não encontrado." });

            // Transforma o DTO em JSON e envia como ficheiro para download
            var jsonBytes = System.Text.Encoding.UTF8.GetBytes(System.Text.Json.JsonSerializer.Serialize(data));
            return File(
                jsonBytes,
                "application/json",
                $"meus_dados_{DateTime.UtcNow:yyyyMMdd}.json"
            );
        }

        // 2. Retificar Dados - Direito de Retificação
        [HttpPut("rectify")]
        public async Task<IActionResult> RectifyData([FromBody] RectifyDataRequest request)
        {
            var userEmail = User.Identity?.Name;
            if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

            var updatedUser = await _dataRightsService.UpdateUserDataAsync(
                new AppUserId(userEmail), 
                request.Name, 
                request.Foto
            );

            if (updatedUser == null) return BadRequest(new { error = "Não foi possível atualizar os dados." });

            return Ok(new { 
                message = "Os seus dados foram atualizados com sucesso e o pedido foi registado.",
                data = updatedUser 
            });
        }

        // 3. Eliminar Conta - Direito ao Esquecimento
        [HttpDelete("delete-account")]
        public async Task<IActionResult> DeleteAccount()
        {
            var userEmail = User.Identity?.Name;
            if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

            var success = await _dataRightsService.DeleteUserDataAsync(new AppUserId(userEmail));
            
            if (!success) return BadRequest(new { error = "O processo de eliminação falhou." });

            return Ok(new { message = "A sua conta foi anonimizada com sucesso conforme as diretrizes do GDPR." });
        }

        // 4. Obter Histórico de Pedidos 
        [HttpGet("my-history")]
        public async Task<IActionResult> GetMyRequestHistory()
        {
            var userEmail = User.Identity?.Name;
            if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

            var history = await _dataRightsService.GetUserHistoryAsync(new AppUserId(userEmail));
            return Ok(history);
        }

        // 5. Auditoria Geral 
        [HttpGet("admin/logs")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllAuditLogs()
        {
            var logs = await _dataRightsService.GetAllRequestsAsync();
            return Ok(logs);
        }
    }

    public class RectifyDataRequest
    {
        public string Name { get; set; } = "";
        public string Foto { get; set; } = "";
    }
}