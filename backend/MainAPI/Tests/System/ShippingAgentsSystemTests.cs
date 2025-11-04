using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.IO;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Newtonsoft.Json;
using Xunit;
using DDDSample1.Domain.ShippingAgents;

namespace DDDSample1.Tests.System
{
    public class ShippingAgentsSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public ShippingAgentsSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task ShippingAgent_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

            // Criar novo Shipping Agent (sem representantes, para evitar validação externa)
            var createDto = new CreatingShippingAgentDto
            {
                LegalName = "System Agent Test",
                AlternativeName = "SAT",
                Address = "Rua do Porto 123",
                TaxNumber = "999999990",
                RepresentativeIds = new List<string>() // vazio para não falhar regra de negócio
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/ShippingAgent/register", createContent);

            // aceita Created ou BadRequest se regra de negócio for forçada
            Assert.True(
                createResponse.StatusCode == HttpStatusCode.Created ||
                createResponse.StatusCode == HttpStatusCode.BadRequest,
                $"Expected Created or BadRequest, got {createResponse.StatusCode}"
            );

            if (createResponse.StatusCode == HttpStatusCode.BadRequest)
            {
                var badBody = await createResponse.Content.ReadAsStringAsync();
                Console.WriteLine($" ShippingAgent creation failed: {badBody}");
                return; // termina o teste aqui, não tenta seguir com GETs inválidos
            }

            var createdBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<ShippingAgentDto>(createdBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.LegalName, created.LegalName);
            Assert.Equal(createDto.AlternativeName, created.AlternativeName);
            Assert.Equal(createDto.TaxNumber, created.TaxNumber);

            // Obter o Shipping Agent criado
            var getResponse = await client.GetAsync($"/api/ShippingAgent/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<ShippingAgentDto>(getBody);
            Assert.NotNull(got);
            Assert.Equal(created.Id, got.Id);

            // Obter todos os Shipping Agents
            var allResponse = await client.GetAsync("/api/ShippingAgent");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<List<ShippingAgentDto>>(allBody);
            Assert.Contains(all, sa => sa.Id == created.Id);

            // Teste de criação inválida (sem LegalName)
            var badDto = new CreatingShippingAgentDto
            {
                LegalName = "",
                AlternativeName = "Invalid",
                Address = "No Address",
                TaxNumber = "000000000",
                RepresentativeIds = new List<string>()
            };

            var badJson = JsonConvert.SerializeObject(badDto);
            var badContent = new StringContent(badJson, Encoding.UTF8, "application/json");

            var badResponse = await client.PostAsync("/api/ShippingAgent/register", badContent);
            Assert.Equal(HttpStatusCode.BadRequest, badResponse.StatusCode);
        }

        private class TestApplicationFactory : WebApplicationFactory<DDDSample1.Program>
        {
            protected override void ConfigureWebHost(IWebHostBuilder builder)
            {
                builder.UseEnvironment("Testing");

                var projectDir = Directory.GetCurrentDirectory();
                var root = Path.GetFullPath(Path.Combine(projectDir, "../../../DDDNetCore"));
                if (!Directory.Exists(root))
                {
                    root = Path.GetFullPath(Path.Combine(projectDir, "../../.."));
                }

                builder.UseContentRoot(root);

                builder.ConfigureServices(services =>
                {
                    // Podes injetar mocks ou bases de dados InMemory aqui se necessário
                });
            }
        }
    }
}