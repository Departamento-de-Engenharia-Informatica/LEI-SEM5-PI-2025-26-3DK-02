using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using System;
using IartiAPI.Domain; 

namespace IartiAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PrologController : ControllerBase
    {
        private readonly HttpClient _httpClient;
        // Confirma se esta é a porta do teu Prolog!
        private readonly string _prologBaseUrl = "http://localhost:8080";

        public PrologController(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient();
        }

        // ============================================
        // ENDPOINTS EXISTENTES
        // ============================================

        [HttpGet("shortest_delay")]
        public async Task<IActionResult> GetShortestDelay([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/shortest_delay?date={date}");
        }

        [HttpGet("shortest_delay_auto")]
        public async Task<IActionResult> GetShortestDelayAuto([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/shortest_delay_auto?date={date}");
        }

        [HttpGet("compare_strategies")]
        public async Task<IActionResult> CompareStrategies([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/compare_strategies?date={date}");
        }

        [HttpGet("heuristic")]
        public async Task<IActionResult> GetHeuristic(
            [FromQuery] string type,
            [FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            if (string.IsNullOrWhiteSpace(type))
                type = "spt_dynamic";

            return await ProxyToProlog($"{_prologBaseUrl}/heuristic?date={date}&type={type}");
        }

        [HttpGet("rebalance_docks")]
        public async Task<IActionResult> RebalanceDocks([FromQuery] string date)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            return await ProxyToProlog($"{_prologBaseUrl}/rebalance_docks?date={date}");
        }

        [HttpGet("planning/operation-plans/auto")]
        public async Task<IActionResult> GetAutoOperationPlans(
            [FromQuery] string date,
            [FromQuery] double time_limit = 5)
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "date is required" });

            return await ProxyToProlog($"{_prologBaseUrl}/planning/operation-plans/auto?date={date}&time_limit={time_limit}");
        }

        // ============================================
        // ALGORITMO GENÉTICO (INTEGRAÇÃO ATUALIZADA)
        // ============================================

        /// <summary>
        /// Executa o Algoritmo Genético chamando o endpoint /genetic_algorithm do Prolog
        /// </summary>
        [HttpGet("genetic_algorithm")]
        public async Task<IActionResult> GetGeneticAlgorithm(
            [FromQuery] string date,
            [FromQuery] int population_size,
            [FromQuery] int generations,
            [FromQuery] int prob_crossover,
            [FromQuery] int prob_mutation,
            [FromQuery] int stable_generations,
            [FromQuery] int max_delay,
            [FromQuery] string strategy,
            [FromQuery] double time_limit = 10) // Valor default caso o front não envie
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            // Constroi a URL para chamar o Prolog
            var prologUrl = $"{_prologBaseUrl}/genetic_algorithm?" +
                            $"date={date}&" +
                            $"population_size={population_size}&" +
                            $"generations={generations}&" +
                            $"prob_crossover={prob_crossover}&" +
                            $"prob_mutation={prob_mutation}&" +
                            $"stable_generations={stable_generations}&" +
                            $"max_delay={max_delay}&" +
                            $"strategy={strategy}&" +
                            $"time_limit={time_limit}";

            try
            {
                // Chama o Prolog
                var response = await _httpClient.GetAsync(prologUrl);

                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode((int)response.StatusCode, await response.Content.ReadAsStringAsync());
                }

                var json = await response.Content.ReadAsStringAsync();
                return Content(json, "application/json");
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Erro ao contactar o servidor Prolog", details = ex.Message });
            }
        }

        /// <summary>
        /// Endpoint auxiliar para comparar algoritmos (se implementado no Prolog)
        /// </summary>
        [HttpGet("compare_all_algorithms")]
        public async Task<IActionResult> CompareAllAlgorithms(
            [FromQuery] string date,
            // 1. Nomes corrigidos para bater certo com o Frontend e Prolog
            [FromQuery] int population_size = 50,
            [FromQuery] int generations = 100,
            // 2. Novos parâmetros adicionados (essenciais para a lógica funcionar bem)
            [FromQuery] double time_limit = 2.0,
            [FromQuery] string strategy = "multi") 
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            // 3. Construção da URL correta para o Prolog
            var prologUrl = $"{_prologBaseUrl}/compare_all_algorithms?" +
                            $"date={date}&" +
                            $"population_size={population_size}&" +
                            $"generations={generations}&" +
                            $"time_limit={time_limit}&" +
                            $"strategy={strategy}";

            return await ProxyToProlog(prologUrl);
        }

        /// <summary>
        /// Permite enviar parâmetros via JSON (POST) mas chama o Prolog via GET
        /// Útil se o Frontend preferir enviar um objeto de configuração grande.
        /// </summary>
        [HttpPost("genetic_algorithm_stream")]
        public async Task<IActionResult> GetGeneticAlgorithmPost(
            [FromQuery] string date,
            [FromBody] JsonElement parameters,
            [FromQuery] string strategy = "multi")
        {
            if (string.IsNullOrWhiteSpace(date))
                return BadRequest(new { error = "O parâmetro 'date' é obrigatório" });

            try
            {
                // Extrair parâmetros do JSON Body com Defaults
                var populationSize = parameters.TryGetProperty("population_size", out var p) ? p.GetInt32() : 50;
                var generations = parameters.TryGetProperty("generations", out var g) ? g.GetInt32() : 100;
                var crossover = parameters.TryGetProperty("prob_crossover", out var c) ? c.GetInt32() : 85;
                var mutation = parameters.TryGetProperty("prob_mutation", out var m) ? m.GetInt32() : 10;
                var stableGen = parameters.TryGetProperty("stable_generations", out var s) ? s.GetInt32() : 20;
                var maxDelay = parameters.TryGetProperty("max_delay", out var md) ? md.GetInt32() : 48;

                // Transforma o pedido POST (C#) num pedido GET (Prolog)
                var prologUrl = $"{_prologBaseUrl}/genetic_algorithm?" +
                    $"date={date}&" +
                    $"population_size={populationSize}&" +
                    $"generations={generations}&" +
                    $"prob_crossover={crossover}&" +
                    $"prob_mutation={mutation}&" +
                    $"stable_generations={stableGen}&" +
                    $"max_delay={maxDelay}&" +
                    $"strategy={strategy}";

                return await ProxyToProlog(prologUrl);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = $"Erro ao processar parâmetros JSON: {ex.Message}" });
            }
        }

        // ============================================
        // HELPER: PROXY GENÉRICO
        // ============================================
        private async Task<IActionResult> ProxyToProlog(string url)
        {
            try
            {
                // O Prolog Server está configurado para GET
                var response = await _httpClient.GetAsync(url);

                if (!response.IsSuccessStatusCode)
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    return StatusCode((int)response.StatusCode, new 
                    { 
                        error = "Erro no servidor Prolog", 
                        details = errorContent,
                        url = url // Útil para debug
                    });
                }

                var json = await response.Content.ReadAsStringAsync();
                return Content(json, "application/json");
            }
            catch (HttpRequestException e)
            {
                return StatusCode(503, new // 503 Service Unavailable
                {
                    error = "Não foi possível contactar o servidor Prolog.",
                    details = e.Message,
                    suggestion = "Verifique se o servidor Prolog está a correr (swipl server.pl) na porta configurada."
                });
            }
        }
    }
}