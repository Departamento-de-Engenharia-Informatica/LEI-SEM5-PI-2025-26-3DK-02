using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using System.Linq;
using DDDSample1.Infrastructure.Authorization;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [RoleRequirement(Roles.Admin, Roles.PortOfficer, Roles.ShippingRepresentative, Roles.LogisticsOperator)]
    public class ControlPanelController : ControllerBase
    {
        // GET api/controlpanel/user-info
        [HttpGet("user-info")]
        public async Task<ActionResult<Dictionary<string, object>>> GetUserInfo()
        {
            // Try to read from claims first (when auth is enabled)
            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var name = User.FindFirst(ClaimTypes.Name)?.Value;
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            // Fallback: read from headers (for development without auth)
            if (string.IsNullOrEmpty(email))
                email = Request.Headers["X-User-Email"].FirstOrDefault();
            if (string.IsNullOrEmpty(name))
                name = Request.Headers["X-User-Name"].FirstOrDefault();
            if (string.IsNullOrEmpty(role))
                role = Request.Headers["X-User-Role"].FirstOrDefault();

            var info = new Dictionary<string, object>
            {
                { "email", email ?? "N/A" },
                { "name", name ?? "N/A" },
                { "role", role ?? "Unknown" },
                { "lastLogin", System.DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss") }
            };

            return await Task.FromResult(Ok(info));
        }

        // GET api/controlpanel/role-features
        [HttpGet("role-features")]
        public async Task<ActionResult<object>> GetRoleFeatures()
        {
            // Try to read from claims first (when auth is enabled)
            var role = User.FindFirst(ClaimTypes.Role)?.Value;
            
            // Fallback: read from headers (for development without auth)
            if (string.IsNullOrEmpty(role))
                role = Request.Headers["X-User-Role"].FirstOrDefault();

            var features = GetFeaturesByRole(role);

            return await Task.FromResult(Ok(new
            {
                role = role ?? "Unknown",
                features
            }));
        }

        private List<Dictionary<string, string>> GetFeaturesByRole(string role)
        {
            return role switch
            {
                "Admin" => AdminFeatures(),
                "PortAuthorityOfficer" => PortAuthorityFeatures(),
                "LogisticsOperator" => LogisticsFeatures(),
                "ShippingAgentRepresentative" => ShippingAgentFeatures(),
                _ => DefaultFeatures()
            };
        }

        private List<Dictionary<string, string>> AdminFeatures() => new()
        {
            Feature("Dashboard", "Visão geral administrativa.", "/dashboard"),
            Feature("Gestão de Utilizadores", "Criar e editar utilizadores.", "/users"),
            Feature("Relatórios", "Ver estatísticas e exportações.", "/reports"),
            Feature("Configurações", "Configurações gerais do sistema.", "/settings"),
            Feature("Gerir Docas", "Criar, editar e visualizar docas.", "/docks"),
            Feature("Storage Areas", "Gerir áreas de armazenamento.", "/storage-areas"),
            Feature("Aprovar VVN", "Analisar e aprovar visitas de navios.", "/vvn/review"),
            Feature("Operating Staff", "Gerir trabalhadores.", "/operating-staff"),
            Feature("Visualização 3D Porto", "Visualização 3D", "/port-3d"),
            Feature("Physical Resources", "Gerir recursos e máquinas.", "/physical-resources"),
            Feature("Qualifications", "Gerir certificações.", "/qualifications"),
            Feature("Nova Notificação", "Criar nova VVN.", "/vvn/create"),
            Feature("As Minhas Notificações", "Consultar VVN submetidas.", "/vvn/my-requests"),
            Feature("Shipping Agents", "Gerir agentes.", "/shipping-agent"),
            Feature("Resource Summary", "Resumo de utilização de recursos.", "/resource-summary"),
            Feature("Vessel Visit Execution", "Verificação de chegada em tempo real", "/vve"),
            Feature("Incidentes Operacionais", "Registar e gerir incidentes e afetações.", "/incidents"),
            Feature("Categorias de Tarefas", "Gerir catálogo de tarefas complementares.", "/complementary-task-categories"),
        };

        private List<Dictionary<string, string>> PortAuthorityFeatures() => new()
        {
            Feature("Gerir Docas", "Criar, editar e visualizar docas.", "/docks"),
            Feature("Storage Areas", "Gerir áreas de armazenamento.", "/storage-areas"),
            Feature("Aprovar VVN", "Analisar e aprovar visitas.", "/vvn/review"),
            Feature("Operating Staff", "Gerir trabalhadores.", "/operating-staff"),
            Feature("Relatórios", "Relatórios operacionais.", "/reports"),
            Feature("Visualização 3D Porto", "Ver porto em 3D", "/port-3d"),
            Feature("Resource Summary", "Resumo de utilização de recursos.", "/resource-summary"),
            Feature("Incidentes Operacionais", "Registar e gerir incidentes e afetações.", "/incidents"),
            Feature("Categorias de Tarefas", "Gerir catálogo de tarefas complementares.", "/complementary-task-categories"),
        };

        private List<Dictionary<string, string>> LogisticsFeatures() => new()
        {
            Feature("Physical Resources", "Gerir recursos e máquinas.", "/physical-resources"),
            Feature("Qualifications", "Gerir certificações.", "/qualifications"),
            Feature("Visualização 3D Porto", "Ver porto em 3D", "/port-3d"),
            Feature("Resource Summary", "Resumo de utilização de recursos.", "/resource-summary"),
        };

        private List<Dictionary<string, string>> ShippingAgentFeatures() => new()
        {
            Feature("Nova Notificação", "Criar nova VVN.", "/vvn/create"),
            Feature("As Minhas Notificações", "Consultar VVN submetidas.", "/vvn/my-requests"),
            Feature("Shipping Agents", "Gerir agentes.", "/shipping-agent"),
            Feature("Visualização 3D Porto", "Ver porto em 3D", "/port-3d")
        };

        private List<Dictionary<string, string>> DefaultFeatures() => new()
        {
            Feature("Dashboard", "Painel principal.", "/dashboard")
        };

        private Dictionary<string, string> Feature(string name, string desc, string route)
            => new() { { "name", name }, { "description", desc }, { "route", route } };

        // DEBUG
        [HttpGet("debug-claims")]
        public IActionResult DebugClaims()
        {
            var claims = User.Claims.Select(c => new { c.Type, c.Value });
            return Ok(claims);
        }
    }
}
