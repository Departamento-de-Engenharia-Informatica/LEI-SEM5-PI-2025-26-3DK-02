// using System;
// using System.Linq;
// using System.Net;
// using System.Net.Http;
// using System.Text;
// using System.Threading.Tasks;
// using System.IO;
// using Microsoft.AspNetCore.Hosting;
// using Microsoft.AspNetCore.Mvc.Testing;
// using Newtonsoft.Json;
// using Xunit;
// using DDDSample1.Domain.StorageArea;
//
// namespace DDDSample1.Tests.System
// {
//     public class StorageAreaSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
//     {
//         private readonly WebApplicationFactory<DDDSample1.Program> _factory;
//
//         public StorageAreaSystemTests()
//         {
//             _factory = new TestApplicationFactory();
//         }
//
//         [Fact]
//         public async Task StorageArea_Full_Workflow_via_HttpApi()
//         {
//             var client = _factory.CreateClient();
//
//             // 1. CREATE - POST /api/storagearea
//             var createDto = new CreatingStorageAreaDto
//             {
//                 Code = "SA-TEST-" + Guid.NewGuid().ToString().Substring(0, 8),
//                 Description = "Test Storage Area " + Guid.NewGuid(),
//                 Location = "Test Location",
//                 Type = "Yard",
//                 MaxCapacityTEU = 1000,
//                 PortScope = true,
//                 ServedDocks = null
//             };
//
//             var createJson = JsonConvert.SerializeObject(createDto);
//             var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");
//
//             var createResponse = await client.PostAsync("/api/storagearea", createContent);
//             Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
//
//             var createBody = await createResponse.Content.ReadAsStringAsync();
//             var created = JsonConvert.DeserializeObject<StorageAreaDto>(createBody);
//             Assert.NotNull(created);
//             Assert.Equal(createDto.Code, created.Code);
//             Assert.Equal(createDto.Description, created.Description);
//             Assert.Equal(createDto.Location, created.Location);
//             Assert.Equal(createDto.Type, created.Type);
//             Assert.Equal(createDto.MaxCapacityTEU, created.MaxCapacityTEU);
//             Assert.Equal(createDto.PortScope, created.PortScope);
//             Assert.True(created.Active);
//
//             // 2. GET BY ID - GET /api/storagearea/{id}
//             var getResponse = await client.GetAsync($"/api/storagearea/{created.Id}");
//             Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
//
//             var getBody = await getResponse.Content.ReadAsStringAsync();
//             var got = JsonConvert.DeserializeObject<StorageAreaDto>(getBody);
//             Assert.Equal(created.Id, got.Id);
//             Assert.Equal(createDto.Code, got.Code);
//             Assert.Equal(createDto.Description, got.Description);
//
//             // 3. UPDATE - PATCH /api/storagearea/{id}
//             var updateDto = new UpdatingStorageAreaDto
//             {
//                 Id = created.Id,
//                 Description = "Updated Description " + Guid.NewGuid(),
//                 Location = "Updated Location",
//                 MaxCapacityTEU = 1500,
//                 CurrentOccupancyTEU = 500
//             };
//
//             var updateJson = JsonConvert.SerializeObject(updateDto);
//             var updateContent = new StringContent(updateJson, Encoding.UTF8, "application/json");
//             var updateResponse = await client.PatchAsync($"/api/storagearea/{created.Id}", updateContent);
//             Assert.Equal(HttpStatusCode.OK, updateResponse.StatusCode);
//
//             var updateBody = await updateResponse.Content.ReadAsStringAsync();
//             var updated = JsonConvert.DeserializeObject<StorageAreaDto>(updateBody);
//             Assert.Equal(updateDto.Description, updated.Description);
//             Assert.Equal(updateDto.Location, updated.Location);
//             Assert.Equal(updateDto.MaxCapacityTEU, updated.MaxCapacityTEU);
//             Assert.Equal(updateDto.CurrentOccupancyTEU, updated.CurrentOccupancyTEU);
//
//             // 4. GET ALL - GET /api/storagearea
//             var allResponse = await client.GetAsync("/api/storagearea");
//             Assert.Equal(HttpStatusCode.OK, allResponse.StatusCode);
//
//             var allBody = await allResponse.Content.ReadAsStringAsync();
//             var all = JsonConvert.DeserializeObject<StorageAreaDto[]>(allBody);
//             Assert.Contains(all, sa => sa.Id == created.Id);
//
//             // 5. INACTIVATE - PUT /api/storagearea/{id}/inactivate
//             var inactivateResponse = await client.PutAsync($"/api/storagearea/{created.Id}/inactivate", null);
//             Assert.Equal(HttpStatusCode.OK, inactivateResponse.StatusCode);
//
//             var inactivateBody = await inactivateResponse.Content.ReadAsStringAsync();
//             var inactivated = JsonConvert.DeserializeObject<StorageAreaDto>(inactivateBody);
//             Assert.False(inactivated.Active);
//
//             // 6. DELETE - DELETE /api/storagearea/{id}
//             var deleteResponse = await client.DeleteAsync($"/api/storagearea/{created.Id}");
//             Assert.Equal(HttpStatusCode.OK, deleteResponse.StatusCode);
//
//             // 7. Verify deletion - GET /api/storagearea/{id} should return NotFound
//             var verifyDeleteResponse = await client.GetAsync($"/api/storagearea/{created.Id}");
//             Assert.Equal(HttpStatusCode.NotFound, verifyDeleteResponse.StatusCode);
//         }
//
//         [Fact]
//         public async Task Create_StorageArea_Returns_Created()
//         {
//             var client = _factory.CreateClient();
//
//             var createDto = new CreatingStorageAreaDto
//             {
//                 Code = "SA-CREATE-" + Guid.NewGuid().ToString().Substring(0, 8),
//                 Description = "Create Test Storage Area",
//                 Location = "Test Location",
//                 Type = "Warehouse",
//                 MaxCapacityTEU = 2000,
//                 PortScope = false
//             };
//
//             var json = JsonConvert.SerializeObject(createDto);
//             var content = new StringContent(json, Encoding.UTF8, "application/json");
//
//             var response = await client.PostAsync("/api/storagearea", content);
//
//             Assert.Equal(HttpStatusCode.Created, response.StatusCode);
//             var body = await response.Content.ReadAsStringAsync();
//             var result = JsonConvert.DeserializeObject<StorageAreaDto>(body);
//             Assert.NotNull(result);
//             Assert.Equal(createDto.Code, result.Code);
//         }
//
//         [Fact]
//         public async Task Get_NonExistentStorageArea_Returns_NotFound()
//         {
//             var client = _factory.CreateClient();
//             var nonExistentId = Guid.NewGuid();
//
//             var response = await client.GetAsync($"/api/storagearea/{nonExistentId}");
//
//             Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
//         }
//
//         [Fact]
//         public async Task Update_NonExistentStorageArea_Returns_NotFound()
//         {
//             var client = _factory.CreateClient();
//             var nonExistentId = Guid.NewGuid();
//
//             var updateDto = new UpdatingStorageAreaDto
//             {
//                 Id = nonExistentId,
//                 Description = "Should not update"
//             };
//
//             var json = JsonConvert.SerializeObject(updateDto);
//             var content = new StringContent(json, Encoding.UTF8, "application/json");
//
//             var response = await client.PatchAsync($"/api/storagearea/{nonExistentId}", content);
//
//             Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
//         }
//
//         [Fact]
//         public async Task GetAll_Returns_Ok()
//         {
//             var client = _factory.CreateClient();
//
//             var response = await client.GetAsync("/api/storagearea");
//
//             Assert.Equal(HttpStatusCode.OK, response.StatusCode);
//             var body = await response.Content.ReadAsStringAsync();
//             var result = JsonConvert.DeserializeObject<StorageAreaDto[]>(body);
//             Assert.NotNull(result);
//         }
//
//         private class TestApplicationFactory : WebApplicationFactory<DDDSample1.Program>
//         {
//             protected override void ConfigureWebHost(IWebHostBuilder builder)
//             {
//                 builder.UseEnvironment("Testing");
//
//                 var projectDir = Directory.GetCurrentDirectory();
//                 var root = Path.GetFullPath(Path.Combine(projectDir, "../../../DDDNetCore"));
//                 if (!Directory.Exists(root))
//                 {
//                     root = Path.GetFullPath(Path.Combine(projectDir, "../../.."));
//                 }
//
//                 builder.UseContentRoot(root);
//             }
//         }
//     }
// }
