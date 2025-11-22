using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System;
using System.Linq;
using System.Security.Claims;
using Microsoft.Extensions.Logging;
using DDDSample1.Domain.Authentication;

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
            if (user?.Identity == null || !user.Identity.IsAuthenticated)
            {
                logger?.LogWarning("Unauthorized access attempt to {Path} - User not authenticated", 
                    context.HttpContext.Request.Path);
                context.Result = new UnauthorizedObjectResult(new { error = "Authentication required" });
                return;
            }

            // Get user's role from claims
            var roleClaim = user.FindFirst(ClaimTypes.Role)?.Value;
            if (string.IsNullOrEmpty(roleClaim))
            {
                logger?.LogWarning("Unauthorized access attempt to {Path} by {User} - No role claim found", 
                    context.HttpContext.Request.Path,
                    user.Identity.Name);
                context.Result = new ForbidResult();
                return;
            }

            // Parse and validate role
            if (!Enum.TryParse<Roles>(roleClaim, out var userRole))
            {
                logger?.LogWarning("Unauthorized access attempt to {Path} by {User} - Invalid role: {Role}", 
                    context.HttpContext.Request.Path,
                    user.Identity.Name,
                    roleClaim);
                context.Result = new ForbidResult();
                return;
            }

            // Check if user's role is in the allowed roles
            if (!_allowedRoles.Contains(userRole))
            {
                logger?.LogWarning("Forbidden access to {Path} by {User} with role {Role} - Required roles: {AllowedRoles}", 
                    context.HttpContext.Request.Path,
                    user.Identity.Name,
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
