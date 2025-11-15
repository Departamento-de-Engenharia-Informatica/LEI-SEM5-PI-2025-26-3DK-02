using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ControlPanelController : ControllerBase
    {
        // GET api/controlpanel
        [HttpGet]
        public async Task<ActionResult<Dictionary<string, object>>> Get()
        {
            var metrics = new Dictionary<string, object>
            {
                { "totalVessels", 42 },
                { "activeVesselVisits", 7 },
                { "storageAreas", 12 },
                { "pendingNotifications", 3 },
                { "uptimeSeconds", (int)System.Environment.TickCount }
            };

            return await Task.FromResult(Ok(metrics));
        }
    }
}

