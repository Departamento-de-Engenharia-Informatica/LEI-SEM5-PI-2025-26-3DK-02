using System;
using Xunit;
using DDDSample1.Domain.Authentication;
using DDDSample1.Infrastructure.Authorization;

namespace Tests.Integration
{
    /// <summary>
    /// Simple integration tests for US 3.2.4 - Role-Based Access Control
    /// </summary>
    public class RBACIntegrationTests
    {
        [Fact]
        public void AllRolesAreDefined()
        {
            Assert.NotEqual(Roles.Unknown, Roles.Admin);
            Assert.NotEqual(Roles.Unknown, Roles.PortOfficer);
            Assert.NotEqual(Roles.Unknown, Roles.ShippingRepresentative);
            Assert.NotEqual(Roles.Unknown, Roles.LogisticsOperator);
        }

        [Theory]
        [InlineData("Admin")]
        [InlineData("PortOfficer")]
        [InlineData("ShippingRepresentative")]
        [InlineData("LogisticsOperator")]
        public void RoleNamesCanBeParsed(string roleName)
        {
            var parsed = Enum.TryParse<Roles>(roleName, out var role);
            Assert.True(parsed);
            Assert.NotEqual(Roles.Unknown, role);
        }

        [Fact]
        public void InvalidRoleNameFailsToParse()
        {
            var parsed = Enum.TryParse<Roles>("InvalidRole", out _);
            Assert.False(parsed);
        }

        [Fact]
        public void RoleRequirementAttributeCanBeCreated()
        {
            var attribute = new RoleRequirementAttribute(Roles.Admin);
            Assert.NotNull(attribute);
        }

        [Fact]
        public void RoleRequirementAttributeAcceptsMultipleRoles()
        {
            var attribute = new RoleRequirementAttribute(Roles.Admin, Roles.PortOfficer);
            Assert.NotNull(attribute);
        }
    }
}
