using System;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Newtonsoft.Json;
using Xunit;
using DDDSample1.Domain.Docks;

namespace DDDSample1.Tests.System
{
    public class DockSystemTests : IClassFixture<WebApplicationFactory<DDDSample1.Program>>
    {
        private readonly WebApplicationFactory<DDDSample1.Program> _factory;

        public DockSystemTests()
        {
            _factory = new TestApplicationFactory();
        }

        // [Fact]
        // public async Task Dock_Full_Workflow_via_HttpApi()
        // {
        //     var client = _factory.CreateClient();
        //
        //     // === CREATE ===
        //     var createDto = new CreatingDockDTO
        //     {
        //         Name = "Dock System Test",
        //         Location = "Lisboa",
        //         Length = 500,
        //         Depth = 50,
        //         MaxDraft = 12,
        //         STSCranes = 3,
        //         VesselTypes = new List<Guid>()
        //         { 
        //             Guid.Parse("01268cc8-d2fd-49c6-a427-84d1d340fb93")
        //         }
        //     };
        //
        //     var createJson = JsonConvert.SerializeObject(createDto);
        //     var createContent = new StringContent(createJson, Encoding.UTF8, "application/json");
        //
        //     var createResponse = await client.PostAsync("/api/dock", createContent);
        //     Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);
        //
        //     var createdBody = await createResponse.Content.ReadAsStringAsync();
        //     var created = JsonConvert.DeserializeObject<DockDTO>(createdBody);
        //     Assert.NotNull(created);
        //     Assert.Equal(createDto.Name, created.Name);
        //     Assert.True(created.Active);
        //
        //     // === GET BY ID ===
        //     var getResponse = await client.GetAsync($"/api/dock/{created.Id}");
        //     Assert.Equal(HttpStatusCode.OK, getResponse.StatusCode);
        //
        //     var getBody = await getResponse.Content.ReadAsStringAsync();
        //     var got = JsonConvert.DeserializeObject<DockDTO>(getBody);
        //     Assert.Equal(created.Id, got.Id);
        //
        //     // === UPDATE NAME ===
        //     var newName = JsonConvert.SerializeObject("Updated Dock Name");
        //     var nameContent = new StringContent(newName, Encoding.UTF8, "application/json");
        //
        //     var patchNameResponse = await client.PatchAsync($"/api/dock/{created.Id}/Name", nameContent);
        //     Assert.Equal(HttpStatusCode.OK, patchNameResponse.StatusCode);
        //
        //     var patchNameBody = await patchNameResponse.Content.ReadAsStringAsync();
        //     var updatedNameDock = JsonConvert.DeserializeObject<DockDTO>(patchNameBody);
        //     Assert.Equal("Updated Dock Name", updatedNameDock.Name);
        //
        //     // === UPDATE LOCATION ===
        //     var newLocation = JsonConvert.SerializeObject("Porto");
        //     var locationContent = new StringContent(newLocation, Encoding.UTF8, "application/json");
        //
        //     var patchLocResponse = await client.PatchAsync($"/api/dock/{created.Id}/Location", locationContent);
        //     Assert.Equal(HttpStatusCode.OK, patchLocResponse.StatusCode);
        //
        //     var patchLocBody = await patchLocResponse.Content.ReadAsStringAsync();
        //     var updatedLocDock = JsonConvert.DeserializeObject<DockDTO>(patchLocBody);
        //     Assert.Equal("Porto", updatedLocDock.Location);
        //
        //     // === UPDATE DIMENSIONS ===
        //     var dimensionsDto = new
        //     {
        //         Length = 600,
        //         Depth = 55,
        //         MaxDraft = 14
        //     };
        //     var dimJson = JsonConvert.SerializeObject(dimensionsDto);
        //     var dimContent = new StringContent(dimJson, Encoding.UTF8, "application/json");
        //
        //     var patchDimResponse = await client.PatchAsync($"/api/dock/{created.Id}/Dimensions", dimContent);
        //     Assert.Equal(HttpStatusCode.OK, patchDimResponse.StatusCode);
        //
        //     var patchDimBody = await patchDimResponse.Content.ReadAsStringAsync();
        //     var updatedDimDock = JsonConvert.DeserializeObject<DockDTO>(patchDimBody);
        //     Assert.Equal(600, updatedDimDock.Length);
        //     Assert.Equal(55, updatedDimDock.Depth);
        //     Assert.Equal(14, updatedDimDock.MaxDraft);
        //
        //     // === CHANGE STATUS ===
        //     var changeStatusResponse = await client.PatchAsync($"/api/dock/{created.Id}/ChangeStatus", null);
        //     Assert.Equal(HttpStatusCode.OK, changeStatusResponse.StatusCode);
        //
        //     var changedBody = await changeStatusResponse.Content.ReadAsStringAsync();
        //     var changedDock = JsonConvert.DeserializeObject<DockDTO>(changedBody);
        //     Assert.False(changedDock.Active);
        //
        //     // === GET BY NAME ===
        //     var getByNameResponse = await client.GetAsync($"/api/dock/ByName/Updated Dock Name");
        //     Assert.Equal(HttpStatusCode.OK, getByNameResponse.StatusCode);
        //
        //     // === GET BY LOCATION ===
        //     var getByLocationResponse = await client.GetAsync($"/api/dock/ByLocation/Porto");
        //     Assert.Equal(HttpStatusCode.OK, getByLocationResponse.StatusCode);
        //
        //     // === INVALID ID - NOT FOUND ===
        //     var invalidId = Guid.NewGuid();
        //     var badGet = await client.GetAsync($"/api/dock/{invalidId}");
        //     Assert.Equal(HttpStatusCode.NotFound, badGet.StatusCode);
        //     
        //     // === DELETE ===
        //     var deleteResponse = await client.DeleteAsync($"/api/dock/{created.Id}");
        //     Assert.Equal(HttpStatusCode.OK, deleteResponse.StatusCode);
        //
        //     var deleteBody = await deleteResponse.Content.ReadAsStringAsync();
        //     var deletedDock = JsonConvert.DeserializeObject<DockDTO>(deleteBody);
        //     Assert.Equal(created.Id, deletedDock.Id);
        // }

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
                });
            }
        }
    }
}
