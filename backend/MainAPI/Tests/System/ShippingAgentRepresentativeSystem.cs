using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgentRepresentative;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Newtonsoft.Json;
using Xunit;

namespace DDDSample1.Tests.System
{
    public class ShippingAgentRepresentativeSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public ShippingAgentRepresentativeSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task ShippingAgentRepresentative_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

            // Generate unique identifiers to avoid database conflicts
            var uniqueId = Guid.NewGuid().ToString("N").Substring(0, 8);
            var timestamp = DateTime.Now.Ticks;

            // ---------- CREATE ----------
            var createDto = new CreatingShippingAgentRepresentativeDTO
            {
                CitizenId = $"PT{timestamp}",
                Name = "John Doe",
                Nationality = "Portuguese",
                Email = $"john.doe.{uniqueId}@example.com",
                PhoneNumber = 912345678
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/shippingagentrepresentative", createContent);

            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createdBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO>(createdBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.CitizenId, created.CitizenId);
            Assert.Equal(createDto.Name, created.Name);
            Assert.Equal(createDto.Nationality, created.Nationality);
            Assert.Equal(createDto.Email, created.Email);
            Assert.Equal(createDto.PhoneNumber, created.PhoneNumber);
            Assert.True(created.Active);

            // ---------- GET BY ID ----------
            var getResponse = await client.GetAsync($"/api/shippingagentrepresentative/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO>(getBody);
            Assert.Equal(created.Id, got.Id);
            Assert.Equal(created.Name, got.Name);

            // ---------- UPDATE NAME ----------
            var updateNameDto = new ChangeNameDTO { NewName = "Jane Smith" };
            var updateNameJson = JsonConvert.SerializeObject(updateNameDto);
            var updateNameContent = new StringContent(updateNameJson, Encoding.UTF8, "application/json");

            var updateNameResponse = await client.PatchAsync($"/api/shippingagentrepresentative/{created.Id}/name", updateNameContent);
            Assert.Equal(HttpStatusCode.OK, updateNameResponse.StatusCode);

            var updatedNameBody = await updateNameResponse.Content.ReadAsStringAsync();
            var updatedName = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO>(updatedNameBody);
            Assert.Equal("Jane Smith", updatedName.Name);

            // ---------- UPDATE EMAIL ----------
            var updateEmailDto = new ChangeEmailDTO { NewEmail = $"jane.smith.{uniqueId}@example.com" };
            var updateEmailJson = JsonConvert.SerializeObject(updateEmailDto);
            var updateEmailContent = new StringContent(updateEmailJson, Encoding.UTF8, "application/json");

            var updateEmailResponse = await client.PatchAsync($"/api/shippingagentrepresentative/{created.Id}/email", updateEmailContent);
            Assert.Equal(HttpStatusCode.OK, updateEmailResponse.StatusCode);

            var updatedEmailBody = await updateEmailResponse.Content.ReadAsStringAsync();
            var updatedEmail = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO>(updatedEmailBody);
            Assert.Equal($"jane.smith.{uniqueId}@example.com", updatedEmail.Email);

            // ---------- UPDATE CITIZEN ID ----------
            var updateCitizenIdDto = new ChangeCitizenIdDTO { NewCitizenId = $"PT{timestamp + 1}" };
            var updateCitizenIdJson = JsonConvert.SerializeObject(updateCitizenIdDto);
            var updateCitizenIdContent = new StringContent(updateCitizenIdJson, Encoding.UTF8, "application/json");

            var updateCitizenIdResponse = await client.PatchAsync($"/api/shippingagentrepresentative/{created.Id}/citizenid", updateCitizenIdContent);
            Assert.Equal(HttpStatusCode.OK, updateCitizenIdResponse.StatusCode);

            var updatedCitizenIdBody = await updateCitizenIdResponse.Content.ReadAsStringAsync();
            var updatedCitizenId = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO>(updatedCitizenIdBody);
            Assert.Equal($"PT{timestamp + 1}", updatedCitizenId.CitizenId);

            // ---------- GET ALL ----------
            var allResponse = await client.GetAsync("/api/shippingagentrepresentative");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO[]>(allBody);
            Assert.Contains(all, r => r.Id == created.Id);

            // ---------- ERROR CASE: Invalid Email ----------
            var invalidEmailDto = new ChangeEmailDTO { NewEmail = "" };
            var invalidEmailJson = JsonConvert.SerializeObject(invalidEmailDto);
            var invalidEmailContent = new StringContent(invalidEmailJson, Encoding.UTF8, "application/json");

            var invalidEmailResponse = await client.PatchAsync($"/api/shippingagentrepresentative/{created.Id}/email", invalidEmailContent);
            Assert.Equal(HttpStatusCode.BadRequest, invalidEmailResponse.StatusCode);

            // ---------- ERROR CASE: Not Found ----------
            var notFoundResponse = await client.GetAsync($"/api/shippingagentrepresentative/{Guid.NewGuid()}");
            Assert.Equal(HttpStatusCode.NotFound, notFoundResponse.StatusCode);

            // ---------- INACTIVATE (DELETE) ----------
            var deleteResponse = await client.DeleteAsync($"/api/shippingagentrepresentative/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, deleteResponse.StatusCode);

            var deletedBody = await deleteResponse.Content.ReadAsStringAsync();
            var deleted = JsonConvert.DeserializeObject<ShippingAgentRepresentativeDTO>(deletedBody);
            Assert.False(deleted.Active);

            // ---------- ERROR CASE: Update Inactive Representative ----------
            var updateInactiveEmailDto = new ChangeEmailDTO { NewEmail = $"should.fail.{uniqueId}@example.com" };
            var updateInactiveEmailJson = JsonConvert.SerializeObject(updateInactiveEmailDto);
            var updateInactiveEmailContent = new StringContent(updateInactiveEmailJson, Encoding.UTF8, "application/json");

            var updateInactiveResponse = await client.PatchAsync($"/api/shippingagentrepresentative/{created.Id}/email", updateInactiveEmailContent);
            Assert.Equal(HttpStatusCode.BadRequest, updateInactiveResponse.StatusCode);
        }

        // ---- WebApplicationFactory Configuration ----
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

                builder.ConfigureServices(services => { });
            }
        }
    }
}