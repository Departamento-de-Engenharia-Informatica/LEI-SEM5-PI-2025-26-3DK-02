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
using DDDSample1.Domain.OperatingStaff;

namespace DDDSample1.Tests.System
{
    public class OperatingStaffSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public OperatingStaffSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        [Fact]
        public async Task OperatingStaff_Full_Workflow_via_HttpApi()
        {
            var client = _factory.CreateClient();

            // 1. CREATE - POST /api/operatingstaff
            var createDto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "OS-" + Guid.NewGuid().ToString().Substring(0, 8),
                ShortName = "Test Staff",
                Email = $"test.staff{Guid.NewGuid().ToString().Substring(0, 8)}@example.com",
                Phone = "+351912345678",
                Qualifications = new List<string> { "Crane Operator", "Forklift Driver" },
                OperationalWindow = "08:00-17:00"
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");

            var createResponse = await client.PostAsync("/api/operatingstaff", createContent);
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

            var createBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<OperatingStaffDto>(createBody);
            Assert.NotNull(created);
            Assert.Equal(createDto.MechanographicNumber, created.MechanographicNumber);
            Assert.Equal(createDto.ShortName, created.ShortName);
            Assert.Equal(createDto.Email, created.Email);
            Assert.Equal(createDto.Phone, created.Phone);
            Assert.Equal(createDto.OperationalWindow, created.OperationalWindow);
            Assert.True(created.Active);

            // 2. GET ALL - GET /api/operatingstaff
            var getAllResponse = await client.GetAsync("/api/operatingstaff");
            Assert.Equal(HttpStatusCode.OK, getAllResponse.StatusCode);

            var getAllBody = await getAllResponse.Content.ReadAsStringAsync();
            var all = JsonConvert.DeserializeObject<OperatingStaffDto[]>(getAllBody);
            Assert.Contains(all, os => os.Id == created.Id);

            // 3. UPDATE - PUT /api/operatingstaff/{id}
            var updateDto = new UpdatingOperatingStaffDto
            {
                ShortName = "Updated Staff Name",
                Email = $"updated.staff{Guid.NewGuid().ToString().Substring(0, 8)}@example.com",
                Phone = "+351987654321",
                Qualifications = new List<string> { "Crane Operator", "Forklift Driver", "Loader" },
                OperationalWindow = "09:00-18:00",
                Status = "Available"
            };

            var updateJson = JsonConvert.SerializeObject(updateDto);
            var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");
            var updateResponse = await client.PutAsync($"/api/operatingstaff/{created.Id}", updateContent);
            Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);

            var updateBody = await updateResponse.Content.ReadAsStringAsync();
            var updated = JsonConvert.DeserializeObject<OperatingStaffDto>(updateBody);
            Assert.Equal(updateDto.ShortName, updated.ShortName);
            Assert.Equal(updateDto.Email, updated.Email);
            Assert.Equal(updateDto.Phone, updated.Phone);
            Assert.Equal(updateDto.OperationalWindow, updated.OperationalWindow);
            Assert.Equal(updateDto.Status, updated.Status);

            // 4. DEACTIVATE - PUT /api/operatingstaff/{id}/deactivate
            var deactivateResponse = await client.PutAsync($"/api/operatingstaff/{created.Id}/deactivate", null);
            Assert.Equal(HttpStatusCode.OK, deactivateResponse.StatusCode);

            var deactivateBody = await deactivateResponse.Content.ReadAsStringAsync();
            var deactivated = JsonConvert.DeserializeObject<OperatingStaffDto>(deactivateBody);
            Assert.False(deactivated.Active);

            // 5. REACTIVATE - PUT /api/operatingstaff/{id}/reactivate
            var reactivateResponse = await client.PutAsync($"/api/operatingstaff/{created.Id}/reactivate", null);
            Assert.Equal(HttpStatusCode.OK, reactivateResponse.StatusCode);

            var reactivateBody = await reactivateResponse.Content.ReadAsStringAsync();
            var reactivated = JsonConvert.DeserializeObject<OperatingStaffDto>(reactivateBody);
            Assert.True(reactivated.Active);
        }

        [Fact]
        public async Task Create_OperatingStaff_Returns_Created()
        {
            var client = _factory.CreateClient();

            var createDto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "OS-CREATE-" + Guid.NewGuid().ToString().Substring(0, 8),
                ShortName = "New Staff Member",
                Email = $"new.staff{Guid.NewGuid().ToString().Substring(0, 8)}@example.com",
                Phone = "+351911222333",
                Qualifications = new List<string> { "Crane Operator" },
                OperationalWindow = "08:00-16:00"
            };

            var json = JsonConvert.SerializeObject(createDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync("/api/operatingstaff", content);

            Assert.Equal(HttpStatusCode.Created, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<OperatingStaffDto>(body);
            Assert.NotNull(result);
            Assert.Equal(createDto.MechanographicNumber, result.MechanographicNumber);
            Assert.Equal(createDto.ShortName, result.ShortName);
        }

        [Fact]
        public async Task Update_NonExistentOperatingStaff_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var updateDto = new UpdatingOperatingStaffDto
            {
                ShortName = "Should not update",
                Email = "nonexistent@example.com",
                Phone = "+351999999999",
                Qualifications = new List<string> { "Test" },
                OperationalWindow = "08:00-17:00",
                Status = "Available"
            };

            var json = JsonConvert.SerializeObject(updateDto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PutAsync($"/api/operatingstaff/{nonExistentId}", content);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Deactivate_NonExistentOperatingStaff_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var response = await client.PutAsync($"/api/operatingstaff/{nonExistentId}/deactivate", null);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task Reactivate_NonExistentOperatingStaff_Returns_NotFound()
        {
            var client = _factory.CreateClient();
            var nonExistentId = Guid.NewGuid();

            var response = await client.PutAsync($"/api/operatingstaff/{nonExistentId}/reactivate", null);

            Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        }

        [Fact]
        public async Task GetAll_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/operatingstaff");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<OperatingStaffDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task GetAll_WithFilter_Returns_Ok()
        {
            var client = _factory.CreateClient();

            var response = await client.GetAsync("/api/operatingstaff?filter=Test");

            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            var body = await response.Content.ReadAsStringAsync();
            var result = JsonConvert.DeserializeObject<OperatingStaffDto[]>(body);
            Assert.NotNull(result);
        }

        [Fact]
        public async Task Create_And_Deactivate_OperatingStaff()
        {
            var client = _factory.CreateClient();

            // Create
            var createDto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "OS-DEACT-" + Guid.NewGuid().ToString().Substring(0, 8),
                ShortName = "Temporary Staff",
                Email = $"temp.staff{Guid.NewGuid().ToString().Substring(0, 8)}@example.com",
                Phone = "+351922333444",
                Qualifications = new List<string> { "General Worker" },
                OperationalWindow = "10:00-19:00"
            };

            var createJson = JsonConvert.SerializeObject(createDto);
            var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");
            var createResponse = await client.PostAsync("/api/operatingstaff", createContent);
            
            Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
            var createBody = await createResponse.Content.ReadAsStringAsync();
            var created = JsonConvert.DeserializeObject<OperatingStaffDto>(createBody);
            Assert.True(created.Active);

            // Deactivate
            var deactivateResponse = await client.PutAsync($"/api/operatingstaff/{created.Id}/deactivate", null);
            Assert.Equal(HttpStatusCode.OK, deactivateResponse.StatusCode);
            
            var deactivateBody = await deactivateResponse.Content.ReadAsStringAsync();
            var deactivated = JsonConvert.DeserializeObject<OperatingStaffDto>(deactivateBody);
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
