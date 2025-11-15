using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using System.Linq;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ControlPanelController : ControllerBase
    {
        // GET api/controlpanel/user-info
        [HttpGet("user-info")]
        public async Task<ActionResult<Dictionary<string, object>>> GetUserInfo()
        {
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var name = User.FindFirst(ClaimTypes.Name)?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;
            
            var userInfo = new Dictionary<string, object>
            {
                { "email", email ?? "N/A" },
                { "name", name ?? "N/A" },
                { "role", role ?? "Unknown" },
                { "lastLogin", System.DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss") }
            };

            return await Task.FromResult(Ok(userInfo));
        }

        // GET api/controlpanel/metrics
        [HttpGet("metrics")]
        public async Task<ActionResult<Dictionary<string, object>>> GetMetrics()
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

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

        // GET api/controlpanel/role-features
        [HttpGet("role-features")]
        public async Task<ActionResult<Dictionary<string, object>>> GetRoleFeatures()
        {
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            var features = GetFeaturesByRole(role);

            return await Task.FromResult(Ok(new Dictionary<string, object>
            {
                { "role", role ?? "Unknown" },
                { "features", features }
            }));
        }

        private List<Dictionary<string, string>> GetFeaturesByRole(string role)
        {
            return role switch
            {
                "Admin" => new List<Dictionary<string, string>>
                {
                    new() { { "name", "Gestão de Utilizadores" }, { "description", "Criar, editar e remover utilizadores" }, { "route", "/users" } },
                    new() { { "name", "Gestão de Navios" }, { "description", "Gerir toda a frota de navios" }, { "route", "/vessels" } },
                    new() { { "name", "Gestão de Docas" }, { "description", "Configurar e gerir docas" }, { "route", "/docks" } },
                    new() { { "name", "Gestão de Áreas de Armazenamento" }, { "description", "Configurar áreas de armazenamento" }, { "route", "/storage-areas" } },
                    new() { { "name", "Relatórios e Estatísticas" }, { "description", "Visualizar todos os relatórios do sistema" }, { "route", "/reports" } },
                    new() { { "name", "Configurações do Sistema" }, { "description", "Configurações gerais e avançadas" }, { "route", "/settings" } },
                    new() { { "name", "Visualização 3D Porto" }, { "description", "Visualizar porto em 3D" }, { "route", "/port-3d" } }
                },
                "PortAuthorityOfficer" => new List<Dictionary<string, string>>
                {
                    new() { { "name", "Notificações de Visitas" }, { "description", "Gerir notificações de visitas de navios" }, { "route", "/vessel-visit-notifications" } },
                    new() { { "name", "Gestão de Navios" }, { "description", "Consultar e aprovar navios" }, { "route", "/vessels" } },
                    new() { { "name", "Gestão de Docas" }, { "description", "Monitorizar docas" }, { "route", "/docks" } },
                    new() { { "name", "Gestão de Áreas de Armazenamento" }, { "description", "Monitorizar áreas de armazenamento" }, { "route", "/storage-areas" } },
                    new() { { "name", "Relatórios" }, { "description", "Relatórios operacionais" }, { "route", "/reports" } },
                    new() { { "name", "Visualização 3D Porto" }, { "description", "Visualizar porto em 3D" }, { "route", "/port-3d" } }
                },
                "ShippingAgentRepresentative" => new List<Dictionary<string, string>>
                {
                    new() { { "name", "Notificações de Visitas" }, { "description", "Criar e gerir notificações de visitas" }, { "route", "/vessel-visit-notifications" } },
                    new() { { "name", "Meus Navios" }, { "description", "Consultar navios do agente" }, { "route", "/vessels" } },
                    new() { { "name", "Visualização 3D Porto" }, { "description", "Visualizar porto em 3D" }, { "route", "/port-3d" } }
                },
                _ => new List<Dictionary<string, string>>
                {
                    new() { { "name", "Dashboard" }, { "description", "Painel principal" }, { "route", "/dashboard" } }
                }
            };
        }
    }
}

