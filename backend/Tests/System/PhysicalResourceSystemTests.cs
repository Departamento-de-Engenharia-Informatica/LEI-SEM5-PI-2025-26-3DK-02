using System;
using System.Collections.Generic;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using System.IO;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Newtonsoft.Json;
using Xunit;
using DDDSample1.Domain.PhysicalResources;

namespace DDDSample1.Tests.System
{
    public class PhysicalResourceSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public PhysicalResourceSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task PhysicalResource_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

            // 1. CREATE - POST /api/physicalresource
            var createDto = new CreatingPhysicalResourceDto
            {
                Code = "PR-" + Guid.NewGuid().ToString().Substring(0, 8),
                Description = "Test Physical Resource " + Guid.NewGuid(),
                Type = "Crane", // Valid enum values: Crane, Truck, Equipment, Other
                OperationalCapacity = 50,
                AssignedAreaId = null,
                SetupTimeMinutes = 30,
                RequiredQualifications = new List<string> { "Crane Operator", "Safety Certified" }
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/physicalresource", createContent);
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<PhysicalResourceDto>(createBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.Code, created.Code);
            Assert.Equal(createDto.Description, created.Description);
            Assert.Equal(createDto.Type, created.Type);
            Assert.Equal(createDto.OperationalCapacity, created.OperationalCapacity);
            Assert.Equal(createDto.SetupTimeMinutes, created.SetupTimeMinutes);
            Assert.True(created.Active);

            // 2. GET BY ID - GET /api/physicalresource/{id}
            var getResponse = await client.GetAsync($"/api/physicalresource/{created.Id}");
            Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);

            var getBody = await getResponse.Content.ReadAsStringAsync();
            var got = JsonConvert.DeserializeObject<PhysicalResourceDto>(getBody);
            Assert.Equal(created.Id, got.Id);
            Assert.Equal(createDto.Code, got.Code);
            Assert.Equal(createDto.Description, got.Description);

            // 3. UPDATE - PUT /api/physicalresource/{id}
            var updateDto = new UpdatingPhysicalResourceDto
            {
                Id = created.Id,
                Description = "Updated Description " + Guid.NewGuid(),
                OperationalCapacity = 75,
                SetupTimeMinutes = 45,
                AssignedAreaId = null,
                Status = "Active" // Valid enum values: Active, Inactive, UnderMaintenance
            };

            var updateJson = JsonConvert.SerializeObject(updateDto);
            var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");
            var updateResponse = await client.PutAsync($"/api/physicalresource/{created.Id}", updateContent);
            Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

            var updateBody = await updateResponse.Content.ReadAsStringAsync();
            var updated = JsonConvert.DeserializeObject<PhysicalResourceDto>(updateBody);
            Assert.Equal(updateDto.Description, updated.Description);
            Assert.Equal(updateDto.OperationalCapacity, updated.OperationalCapacity);
            Assert.Equal(updateDto.SetupTimeMinutes, updated.SetupTimeMinutes);
            Assert.Equal(updateDto.Status, updated.Status);

            // 4. GET ALL - GET /api/physicalresource
            var allResponse = await client.GetAsync("/api/physicalresource");
            Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);

            var allBody = await allResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<PhysicalResourceDto[]>(allBody);
            Assert.Contains(all, pr => pr.Id == created.Id);

            // 5. DEACTIVATE - PATCH /api/physicalresource/{id}/deactivate
            var deactivateResponse = await client.PatchAsync($"/api/physicalresource/{created.Id}/deactivate", null);
            Assert.Equal(HttpStatusCode.OK, deactivateResponse.StatusCode);

            var deactivateBody = await deactivateResponse.Content.ReadAsStringAsync();
            var deactivated = JsonConvert.DeserializeObject<PhysicalResourceDto>(deactivateBody);
            Assert.False(deactivated.Active);

            // 6. ACTIVATE - PATCH /api/physicalresource/{id}/activate
            var activateResponse = await client.PatchAsync($"/api/physicalresource/{created.Id}/activate", null);
            Assert.Equal(HttpStatusCode.OK, activateResponse.StatusCode);

            var activateBody = await activateResponse.Content.ReadAsStringAsync();
            var activated = JsonConvert.DeserializeObject<PhysicalResourceDto>(activateBody);
            Assert.True(activated.Active);
        }

        [Fact]
        public async Task Create_PhysicalResource_Returns_Created()
        {
            var client = _factory.CreateClient();

            var createDto = new CreatingPhysicalResourceDto
            {
                Code = "PR-CREATE-" + Guid.NewGuid().ToString().Substring(0, 8),
                Description = "Create Test Resource",
                Type = "Truck", // Valid enum values: Crane, Truck, Equipment, Other
                OperationalCapacity = 20,
                SetupTimeMinutes = 15,
                RequiredQualifications = new List<string> { "Forklift Driver" }
            };

            var json = JsonConvert.SerializeObject(createDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync("/api/physicalresource", content);

            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<PhysicalResourceDto>(body);
            Assert.NotNull(result);
            Assert.Equal(createDto.Code, result.Code);
            Assert.Equal(createDto.Type, result.Type);
        }

        [Fact]
        public async Task Get_NonExistentPhysicalResource_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var response = await client.GetAsync($"/api/physicalresource/{nonExistentId}");

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Update_NonExistentPhysicalResource_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var updateDto = new UpdatingPhysicalResourceDto
            {
                Id = nonExistentId,
                Description = "Should not update",
                Status = "Inactive" // Valid enum values: Active, Inactive, UnderMaintenance
            };

            var json = JsonConvert.SerializeObject(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PutAsync($"/api/physicalresource/{nonExistentId}", content);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Update_WithMismatchedId_Returns_BadRequest()
        {
            var client = _factory.CreateClient();
            var id1 = Guid.NewGuid();
            var id2 = Guid.NewGuid();

            var updateDto = new UpdatingPhysicalResourceDto
            {
                Id = id2,
                Description = "Mismatched ID",
                Status = "UnderMaintenance" // Valid enum values: Active, Inactive, UnderMaintenance
            };

            var json = JsonConvert.SerializeObject(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PutAsync($"/api/physicalresource/{id1}", content);

            Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        }

        [Fact]
        public async Task Deactivate_NonExistentPhysicalResource_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var response = await client.PatchAsync($"/api/physicalresource/{nonExistentId}/deactivate", null);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Activate_NonExistentPhysicalResource_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var response = await client.PatchAsync($"/api/physicalresource/{nonExistentId}/activate", null);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task GetAll_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/physicalresource");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<PhysicalResourceDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task Search_WithCode_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/physicalresource/search?code=PR");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<PhysicalResourceDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task Search_WithType_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/physicalresource/search?type=Crane");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<PhysicalResourceDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task Search_WithStatus_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/physicalresource/search?status=Active");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<PhysicalResourceDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task Search_WithMultipleParameters_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/physicalresource/search?type=Crane&status=Active");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<PhysicalResourceDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task Create_And_Deactivate_PhysicalResource()
        {
            var client = _factory.CreateClient();

            // Create
            var createDto = new CreatingPhysicalResourceDto
            {
                Code = "PR-DEACT-" + Guid.NewGuid().ToString().Substring(0, 8),
                Description = "Temporary Resource",
                Type = "Equipment", // Valid enum values: Crane, Truck, Equipment, Other
                OperationalCapacity = 100,
                SetupTimeMinutes = 60,
                RequiredQualifications = new List<string> { "Container Handler License" }
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");
            var createResponse = await client.PostAsync("/api/physicalresource", createContent);
            
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
            var createBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<PhysicalResourceDto>(createBody);
            Assert.True(created.Active);

            // Deactivate
            var deactivateResponse = await client.PatchAsync($"/api/physicalresource/{created.Id}/deactivate", null);
            Assert.Equal(HttpStatusCode.OK, deactivateResponse.StatusCode);
            
            var deactivateBody = await deactivateResponse.Content.ReadAsStringAsync();
            var deactivated = JsonConvert.DeserializeObject<PhysicalResourceDto>(deactivateBody);
            Assert.False(deactivated.Active);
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
