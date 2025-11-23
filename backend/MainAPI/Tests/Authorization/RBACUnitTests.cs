using System;
using System.Collections.Generic;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;
using DDDSample1.Infrastructure.Authorization;
using DDDSample1.Domain.Authentication;

namespace Tests.Authorization
{
    /// <summary>
    /// Unit tests for US 3.2.4 - Role-Based Access Control
    /// </summary>
    public class RBACUnitTests
    {
        private readonly Mock<ILogger<RoleRequirementAttribute>> _mockLogger;

        public RBACUnitTests()
        {
            _mockLogger = new Mock<ILogger<RoleRequirementAttribute>>();
        }

        private AuthorizationFilterContext CreateContext(ClaimsPrincipal user)
        {
            var httpContext = new DefaultHttpContext { User = user };
            
            var serviceProvider = new Mock<IServiceProvider>();
            serviceProvider
                .Setup(sp => sp.GetService(typeof(ILogger<RoleRequirementAttribute>)))
                .Returns(_mockLogger.Object);
            
            httpContext.RequestServices = serviceProvider.Object;

            var actionContext = new ActionContext(
                httpContext,
                new Microsoft.AspNetCore.Routing.RouteData(),
                new Microsoft.AspNetCore.Mvc.Abstractions.ActionDescriptor()
            );

            return new AuthorizationFilterContext(actionContext, new List<IFilterMetadata>());
        }

        [Fact]
        public void UnauthenticatedUser_ReturnsUnauthorized()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var context = CreateContext(new ClaimsPrincipal());

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.IsType<UnauthorizedObjectResult>(context.Result);
        }

        [Fact]
        public void AdminUser_CanAccessAdminRoute()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "AdminUser"),
                new Claim(ClaimTypes.Role, "Admin")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.Null(context.Result);
        }

        [Fact]
        public void PortOfficerUser_CanAccessPortOfficerRoute()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.PortOfficer);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "PortOfficer"),
                new Claim(ClaimTypes.Role, "PortOfficer")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.Null(context.Result);
        }

        [Fact]
        public void UserWithoutRole_IsDenied()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "User")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.IsType<ForbidResult>(context.Result);
        }

        [Fact]
        public void UserWithWrongRole_ReturnsForbidden()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "PortOfficer"),
                new Claim(ClaimTypes.Role, "PortOfficer")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            var result = Assert.IsType<ObjectResult>(context.Result);
            Assert.Equal(403, result.StatusCode);
        }

        [Fact]
        public void InvalidRole_ReturnsForbidden()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "User"),
                new Claim(ClaimTypes.Role, "InvalidRole")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.IsType<ForbidResult>(context.Result);
        }

        [Fact]
        public void MultipleAllowedRoles_AdminCanAccess()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin, Roles.PortOfficer);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "Admin"),
                new Claim(ClaimTypes.Role, "Admin")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.Null(context.Result);
        }

        [Fact]
        public void MultipleAllowedRoles_PortOfficerCanAccess()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin, Roles.PortOfficer);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "PortOfficer"),
                new Claim(ClaimTypes.Role, "PortOfficer")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            Assert.Null(context.Result);
        }

        [Fact]
        public void MultipleAllowedRoles_UnauthorizedRoleDenied()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin, Roles.PortOfficer);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "LogisticsOp"),
                new Claim(ClaimTypes.Role, "LogisticsOperator")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            var result = Assert.IsType<ObjectResult>(context.Result);
            Assert.Equal(403, result.StatusCode);
        }

        [Fact]
        public void UnauthorizedAttempt_IsLogged()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var context = CreateContext(new ClaimsPrincipal());

            // Act
            attribute.OnAuthorization(context);

            // Assert
            _mockLogger.Verify(
                x => x.Log(
                    LogLevel.Warning,
                    It.IsAny<EventId>(),
                    It.IsAny<It.IsAnyType>(),
                    It.IsAny<Exception>(),
                    It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
                Times.Once);
        }

        [Fact]
        public void ForbiddenAttempt_IsLogged()
        {
            // Arrange
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            var identity = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.Name, "User"),
                new Claim(ClaimTypes.Role, "LogisticsOperator")
            }, "Test");
            var context = CreateContext(new ClaimsPrincipal(identity));

            // Act
            attribute.OnAuthorization(context);

            // Assert
            _mockLogger.Verify(
                x => x.Log(
                    LogLevel.Warning,
                    It.IsAny<EventId>(),
                    It.IsAny<It.IsAnyType>(),
                    It.IsAny<Exception>(),
                    It.IsAny<Func<It.IsAnyType, Exception?, string>>()),
                Times.AtLeastOnce);
        }
    }
}
