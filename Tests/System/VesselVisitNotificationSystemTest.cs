using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.ShippingAgents;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Newtonsoft.Json;
using Xunit;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.Vessels;


namespace DDDSample1.Tests.System
{
    public class VesselVisitNotificationSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public VesselVisitNotificationSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task VesselVisitNotification_Full_Workflow_via_HttpApi() 
        {
            var client = _factory.CreateClient();

            // ---------- CREATE ----------
            var createDto = new CreatingVesselVisitNotificationDTO
            {
                ETA = "Test",
                ETD = "Test",
                CaptainId = "PT32345679", //Essencial pertencer a um existente
                DangerousCargo = false,
                SpecialInstructions = "Test",


                ShippingAgentRepresentativeId = "5ff04548-7a24-47d5-a286-806baf447011", //Essencial pertencer a um existente
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/vesselvisitnotifications", createContent);
            
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createdBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<VesselVisitNotificationDto>(createdBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.CaptainId, created.CaptainId);
            Assert.Equal(createDto.SpecialInstructions, created.SpecialInstructions);

            // ---------- GET BY ID ----------
            var getResponse = await client.GetAsync($"/api/vesselvisitnotifications/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<VesselVisitNotificationDto>(getBody);
            Assert.Equal(created.Id, got.Id);

            // ---------- UPDATE ETA/ETD ----------
            var updateDto = new { ETA = "2025-10-26T12:00Z", ETD = "2025-10-29T18:00Z" };
            var updateJson = JsonConvert.SerializeObject(updateDto);
            var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");

            var updateResponse = await client.PutAsync($"/api/vesselvisitnotifications/{created.Id}/etaetd", updateContent);
            Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

            var updatedBody = await updateResponse.Content.ReadAsStringAsync();
            var updated = JsonConvert.DeserializeObject<VesselVisitNotificationDto>(updatedBody);
            Assert.Equal(updateDto.ETA, updated.ETA);
            Assert.Equal(updateDto.ETD, updated.ETD);

            // ---------- TOGGLE DANGEROUS CARGO ----------
            var toggleResponse = await client.PutAsync($"/api/vesselvisitnotifications/{created.Id}/toggle-dangerous-cargo", null);
            Assert.Equal(HttpStatusCode.OK, toggleResponse.StatusCode);

            var toggledBody = await toggleResponse.Content.ReadAsStringAsync();
            var toggled = JsonConvert.DeserializeObject<VesselVisitNotificationDto>(toggledBody);
            Assert.True(toggled.DangerousCargo);

            // ---------- GET ALL ----------
            var allResponse = await client.GetAsync("/api/vesselvisitnotifications");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<VesselVisitNotificationDto[]>(allBody);
            Assert.Contains(all, v => v.Id == created.Id);

            // ---------- ERROR CASE ----------
            var invalidResponse = await client.GetAsync($"/api/vesselvisitnotifications/{Guid.NewGuid()}");
            Assert.Equal(HttpStatusCode.NotFound, invalidResponse.StatusCode);
            
            // ---------- DELETE ----------
            var deleteResponse = await client.DeleteAsync($"/api/vesselvisitnotifications/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, deleteResponse.StatusCode);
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
