using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace IartiAPI.Domain
{
    public class prolog_connection
    {
        private readonly HttpClient _httpClient;
        private readonly string _baseUrl = "http://localhost:5000"; // Porta do servidor Prolog

        public prolog_connection(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        public async Task<JsonDocument> ProcessJsonAsync(int userNumber)
        {
            var payload = new { set_user = userNumber };
            string jsonString = JsonSerializer.Serialize(payload);
            var content = new StringContent(jsonString, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync($"{_baseUrl}/processa_json", content);
            response.EnsureSuccessStatusCode();

            string jsonReply = await response.Content.ReadAsStringAsync();
            return JsonDocument.Parse(jsonReply);
        }
    }
}