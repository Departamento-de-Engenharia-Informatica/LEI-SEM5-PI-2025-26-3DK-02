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
using DDDSample1.Domain.Qualifications;

namespace DDDSample1.Tests.System
{
    public class QualificationSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public QualificationSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task Qualification_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

           
            var createDto = new CreatingQualificationDto
            {
                Name = "Test Qualification " + Guid.NewGuid()
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/qualification", createContent);
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<QualificationDto>(createBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.Name, created.Name);
            Assert.True(created.Active);

            
            var getResponse = await client.GetAsync($"/api/qualification/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<QualificationDto>(getBody);
            Assert.Equal(created.Id, got.Id);
            Assert.Equal(createDto.Name, got.Name);

            
            var updateDto = new QualificationDto
            {
                Id = created.Id,
                Name = created.Name + " Updated",
                Active = true
            };

            var updateJson = JsonConvert.SerializeObject(updateDto);
            var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");
            var updateResponse = await client.PutAsync($"/api/qualification/{created.Id}", updateContent);
            Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

            var updateBody = await updateResponse.Content.ReadAsStringAsync();
            var updated = JsonConvert.DeserializeObject<QualificationDto>(updateBody);
            Assert.Equal(updateDto.Name, updated.Name);

           
            var allResponse = await client.GetAsync("/api/qualification");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<QualificationDto[]>(allBody);
            Assert.Contains(all, q => q.Id == created.Id);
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
