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
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Tests.System
{
    public class VesselTypeSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public VesselTypeSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task VesselType_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

            
            var createDto = new CreatingVesselTypeDto
            {
                Name = "ContainerShip",
                Description = "Container transport vessel type",
                Capacity = 5000,
                MaxRows = 20,
                MaxBays = 10,
                MaxTiers = 5
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/VesselTypes", createContent);
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<VesselTypeDto>(createBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.Name, created.Name);
            Assert.Equal(createDto.Description, created.Description);
            Assert.True(created.Active);

            
            var getResponse = await client.GetAsync($"/api/VesselTypes/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<VesselTypeDto>(getBody);
            Assert.Equal(created.Id, got.Id);
            Assert.Equal(createDto.Name, got.Name);

           
            var updateDto = new VesselTypeDto
            {
                Id = created.Id,
                Name = "UpdatedContainerShip",
                Description = "Updated type for container ships",
                Capacity = 6000,
                MaxRows = 22,
                MaxBays = 12,
                MaxTiers = 6,
                Active = true
            };

            var updateJson = JsonConvert.SerializeObject(updateDto);
            var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");
            var updateResponse = await client.PutAsync($"/api/VesselTypes/{created.Id}", updateContent);

            Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

            var updateBody = await updateResponse.Content.ReadAsStringAsync();
            var updated = JsonConvert.DeserializeObject<VesselTypeDto>(updateBody);
            Assert.Equal(updateDto.Name, updated.Name);
            Assert.Equal(updateDto.Description, updated.Description);

            
            var allResponse = await client.GetAsync("/api/VesselTypes");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<VesselTypeDto[]>(allBody);
            Assert.Contains(all, v => v.Id == created.Id);

          
            var deleteResponse = await client.DeleteAsync($"/api/VesselTypes/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, deleteResponse.StatusCode);

            var deleteBody = await deleteResponse.Content.ReadAsStringAsync();
            var deleted = JsonConvert.DeserializeObject<VesselTypeDto>(deleteBody);
            Assert.False(deleted.Active);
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
