using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System;
using System.Linq;
using System.Security.Claims;
using Microsoft.Extensions.Logging;
using DDDSample1.Domain.Authentication;
using Microsoft.AspNetCore.Http;

namespace DDDSample1.Infrastructure.Authorization
{
    /// <summary>
    /// Attribute to enforce role-based access control on controller actions
    /// </summary>
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = false)]
    public class RoleRequirementAttribute : Attribute, IAuthorizationFilter
    {
        private readonly Roles[] _allowedRoles;

        public RoleRequirementAttribute(params Roles[] allowedRoles)
        {
            _allowedRoles = allowedRoles ?? throw new ArgumentNullException(nameof(allowedRoles));
        }

        public void OnAuthorization(AuthorizationFilterContext context)
        {
            var logger = context.HttpContext.RequestServices
                .GetService(typeof(ILogger<RoleRequirementAttribute>)) as ILogger<RoleRequirementAttribute>;

            // Check if user is authenticated
            var user = context.HttpContext.User;
            logger?.LogDebug("RoleRequirement: Incoming request {Path}. User.Identity.IsAuthenticated={IsAuth}", context.HttpContext.Request.Path, user?.Identity?.IsAuthenticated);
            Console.WriteLine($"[RoleRequirement] Incoming request {context.HttpContext.Request.Path}. IsAuthenticated={user?.Identity?.IsAuthenticated}");
            if (user?.Identity == null || !user.Identity.IsAuthenticated)
            {
                // Attempt header-based fallback (for development without full auth)
                var headers = context.HttpContext.Request.Headers;
                var headerEmail = headers["X-User-Email"].FirstOrDefault();
                var headerName = headers["X-User-Name"].FirstOrDefault();
                var headerRole = headers["X-User-Role"].FirstOrDefault();
                logger?.LogDebug("RoleRequirement: Header fallback values - X-User-Email='{Email}', X-User-Name='{Name}', X-User-Role='{Role}'", headerEmail, headerName, headerRole);
                Console.WriteLine($"[RoleRequirement] Header fallback: Email={headerEmail} Name={headerName} Role={headerRole}");

                if (!string.IsNullOrEmpty(headerName) || !string.IsNullOrEmpty(headerEmail) || !string.IsNullOrEmpty(headerRole))
                {
                    var claims = new[] {
                        new Claim(ClaimTypes.Name, headerName ?? string.Empty),
                        new Claim(ClaimTypes.Email, headerEmail ?? string.Empty),
                        new Claim(ClaimTypes.Role, headerRole ?? string.Empty)
                    };

                    var identity = new ClaimsIdentity(claims, "HeaderFallback");
                    context.HttpContext.User = new ClaimsPrincipal(identity);
                    logger?.LogDebug("RoleRequirement: Header fallback created ClaimsPrincipal with authType '{AuthType}' and {ClaimCount} claims", identity.AuthenticationType, identity.Claims.Count());
                    Console.WriteLine($"[RoleRequirement] Created ClaimsPrincipal authType={identity.AuthenticationType} claimsCount={identity.Claims.Count()}");
                    user = context.HttpContext.User;
                }
                else
                {
                    logger?.LogWarning("Unauthorized access attempt to {Path} - User not authenticated",
                        context.HttpContext.Request.Path);
                    context.Result = new UnauthorizedObjectResult(new { error = "Authentication required" });
                    return;
                }
            }

            // Get user's role from claims
            var roleClaim = user.FindFirst(ClaimTypes.Role)?.Value;
            roleClaim = roleClaim?.Trim();
            Console.WriteLine($"[RoleRequirement] roleClaim after trim: '{roleClaim}'");
            if (string.IsNullOrEmpty(roleClaim))
            {
                logger?.LogWarning("Unauthorized access attempt to {Path} by {User} - No role claim found",
                    context.HttpContext.Request.Path,
                    user.Identity?.Name);
                context.Result = new ForbidResult();
                return;
            }

            // Parse and validate role
            if (!Enum.TryParse<Roles>(roleClaim, true, out var userRole))
            {
                logger?.LogWarning("Unauthorized access attempt to {Path} by {User} - Invalid role: {Role}",
                    context.HttpContext.Request.Path,
                    user.Identity?.Name,
                    roleClaim);
                context.Result = new ForbidResult();
                return;
            }

            // Check if user's role is in the allowed roles
            if (!_allowedRoles.Contains(userRole))
            {
                logger?.LogWarning("Forbidden access to {Path} by {User} with role {Role} - Required roles: {AllowedRoles}",
                    context.HttpContext.Request.Path,
                    user.Identity?.Name,
                    userRole,
                    string.Join(", ", _allowedRoles));

                context.Result = new ObjectResult(new
                {
                    error = "Access denied",
                    message = "You do not have permission to access this resource"
                })
                {
                    StatusCode = 403
                };
            }
        }
    }
}
