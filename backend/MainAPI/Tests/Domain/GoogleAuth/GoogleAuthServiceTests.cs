using System;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Tests.Domain.Authentication
{
    public class GoogleAuthServiceTests
    {
        private string CreateFakeJwt(string email)
        {
            var tokenHandler = new JwtSecurityTokenHandler();

            var token = new JwtSecurityToken(
                claims: new[] { new Claim("email", email) }
            );

            return tokenHandler.WriteToken(token);
        }

        private GoogleAuthService CreateService(IAppUserRepository repo = null)
        {
            var mockConfig = new Mock<Microsoft.Extensions.Configuration.IConfiguration>();
            mockConfig.Setup(c => c["Jwt:Key"]).Returns("SuperSecretKey1234567890");
            mockConfig.Setup(c => c["Jwt:Issuer"]).Returns("TestIssuer");
            mockConfig.Setup(c => c["Jwt:Audience"]).Returns("TestAudience");

            return new GoogleAuthService(mockConfig.Object, repo ?? new Mock<IAppUserRepository>().Object);
        }

        [Fact]
        public async Task GetUser_ReturnsUser_WhenActiveAndHasRole()
        {
            var mockRepo = new Mock<IAppUserRepository>();

            var user = new AppUser("user@test.com", "John", "photo.jpg");
            user.SetRole(Roles.Admin);
            user.Activate();

            mockRepo.Setup(r => r.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync(user);

            var service = CreateService(mockRepo.Object);

            var token = new TokenResponse { IdToken = CreateFakeJwt("user@test.com") };

            var result = await service.GetUser(token);

            Assert.NotNull(result);
            Assert.Equal(Roles.Admin, result.Role);
            Assert.Equal("active", result.status);
        }

        [Fact]
        public async Task GetUser_ThrowsException_WhenInactive()
        {
            var mockRepo = new Mock<IAppUserRepository>();

            var user = new AppUser("user@test.com", "John", "photo.jpg");
            user.SetRole(Roles.Admin);

            mockRepo.Setup(r => r.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync(user);

            var service = CreateService(mockRepo.Object);

            var token = new TokenResponse { IdToken = CreateFakeJwt("user@test.com") };

            await Assert.ThrowsAsync<Exception>(() => service.GetUser(token));
        }

        [Fact]
        public async Task GetUser_ThrowsException_WhenNoRole()
        {
            var mockRepo = new Mock<IAppUserRepository>();

            var user = new AppUser("user@test.com", "John", "photo.jpg");
            // Role = Unknown
            user.Activate();

            mockRepo.Setup(r => r.GetByEmailAsync(It.IsAny<string>())).ReturnsAsync(user);

            var service = CreateService(mockRepo.Object);

            var token = new TokenResponse { IdToken = CreateFakeJwt("user@test.com") };

            await Assert.ThrowsAsync<Exception>(() => service.GetUser(token));
        }
    }
}
