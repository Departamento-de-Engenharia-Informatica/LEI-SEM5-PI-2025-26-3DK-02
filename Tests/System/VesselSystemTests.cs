using System;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.IO;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Newtonsoft.Json;
using Xunit;
using DDDSample1.Domain.Vessels;

namespace DDDSample1.Tests.System
{
    public class VesselSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public VesselSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task Vessel_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

            var vesselTypeDto = new
            {
                Description = "Cargo Ship Type Test"
            };

            var typeJson = JsonConvert.SerializeObject(vesselTypeDto);
            var typeContent = new StringContent(typeJson, Encoding.UTF8, "application/json");
            var typeResponse = await client.PostAsync("/api/vesselTypes", typeContent);
            Assert.Equal(HttpStatusCode.Created, typeResponse.StatusCode);

            var typeBody = await typeResponse.Content.ReadAsStringAsync();
            dynamic createdType = JsonConvert.DeserializeObject(typeBody);
            string vesselTypeId = createdType.id ?? createdType.Id;

           
            var createDto = new CreatingVesselDto
            {
                IMO = "1234567",
                Name = "System Vessel Test",
                VesselTypeId = vesselTypeId,
                OperatorName = "Test Operator"
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");
            var createResponse = await client.PostAsync("/api/vessels", createContent);

            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createdBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<VesselDto>(createdBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.IMO, created.IMO);
            Assert.Equal(createDto.Name, created.Name);

           
            var getResponse = await client.GetAsync($"/api/vessels/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<VesselDto>(getBody);
            Assert.Equal(created.Id, got.Id);

         
            var updateDto = new VesselDto
            {
                Id = created.Id,
                IMO = created.IMO,
                Name = "Updated Vessel Name",
                OperatorName = "Updated Operator",
                VesselTypeId = vesselTypeId
            };

            var updateJson = JsonConvert.SerializeObject(updateDto);
            var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");
            var updateResponse = await client.PutAsync($"/api/vessels/{created.Id}", updateContent);
            Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

            var updatedBody = await updateResponse.Content.ReadAsStringAsync();
            var updated = JsonConvert.DeserializeObject<VesselDto>(updatedBody);
            Assert.Equal(updateDto.Name, updated.Name);
            Assert.Equal(updateDto.OperatorName, updated.OperatorName);

          
            var allResponse = await client.GetAsync("/api/vessels");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<VesselDto[]>(allBody);
            Assert.Contains(all, v => v.Id == created.Id);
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
            }
        }
    }
}
