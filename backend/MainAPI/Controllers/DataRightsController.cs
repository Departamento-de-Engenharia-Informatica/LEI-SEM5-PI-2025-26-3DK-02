using System;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.Authentication;
using DDDSample1.Application.DataRights;

namespace DDDSample1.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DataRightsController : ControllerBase
    {
        private readonly DataRightsService _dataRightsService;

        public DataRightsController(DataRightsService dataRightsService)
        {
            _dataRightsService = dataRightsService;
        }

        // 1. Histórico de Pedidos (GET api/data-rights/my-history)
        [HttpGet("my-history")]
        public async Task<IActionResult> GetMyRequestHistory([FromQuery] string email)
        {
            try 
            {
                if (string.IsNullOrWhiteSpace(email))
                    return BadRequest(new { error = "Email é obrigatório." });

                var history = await _dataRightsService.GetUserHistoryAsync(new AppUserId(email));
                
                return Ok(history ?? new List<UserDataRequestDto>());
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Erro interno ao buscar histórico.", details = ex.Message });
            }
        }

        // 2. Retificar Dados (PUT api/data-rights/rectify)
        [HttpPut("rectify")]
        public async Task<IActionResult> RectifyData([FromBody] RectifyDataRequest request)
        {
            try
            {
                if (request == null || string.IsNullOrWhiteSpace(request.Email))
                    return BadRequest(new { error = "Dados inválidos ou email ausente." });

                var updatedUser = await _dataRightsService.UpdateUserDataAsync(
                    new AppUserId(request.Email),
                    request.Name,
                    request.Foto
                );

                if (updatedUser == null)
                    return NotFound(new { error = "Utilizador não encontrado para atualização." });

                return Ok(new { message = "Dados atualizados com sucesso!", data = updatedUser });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Erro ao atualizar dados.", details = ex.Message });
            }
        }

        // 3. Exportar Dados (GET api/data-rights/export)
        [HttpGet("export")]
        public async Task<IActionResult> ExportMyData([FromQuery] string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest(new { error = "Email é obrigatório." });

            var data = await _dataRightsService.GetUserDataForExportAsync(new AppUserId(email));
            
            if (data == null)
                return NotFound(new { error = "Utilizador não encontrado." });

            var jsonBytes = System.Text.Encoding.UTF8.GetBytes(
                System.Text.Json.JsonSerializer.Serialize(data)
            );

            var fileName = $"meus_dados_{DateTime.UtcNow:yyyyMMdd_HHmm}.json";
            return File(jsonBytes, "application/json", fileName);
        }

        // 4. Eliminar Conta (DELETE api/data-rights/delete-account)
        [HttpDelete("delete-account")]
        public async Task<IActionResult> DeleteAccount([FromQuery] string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return BadRequest(new { error = "Email é obrigatório." });

            var success = await _dataRightsService.DeleteUserDataAsync(new AppUserId(email));
            
            if (!success)
                return BadRequest(new { error = "Falha ao processar eliminação da conta." });

            return Ok(new { message = "Os seus dados foram anonimizados com sucesso conforme o GDPR." });
        }
    }

    // DTO para a requisição de atualização
    public class RectifyDataRequest
    {
        public string Email { get; set; }
        public string Name { get; set; }
        public string Foto { get; set; }
    }
}