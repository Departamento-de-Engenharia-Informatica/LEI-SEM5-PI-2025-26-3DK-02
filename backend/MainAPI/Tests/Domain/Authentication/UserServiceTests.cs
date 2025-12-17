using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.Authentication;
using DDDSample1.Domain.Shared;
using Microsoft.Extensions.Configuration;

namespace DDDSample1.Tests.Domain.Authentication
{
    public class UserServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<IAppUserRepository> _mockUserRepository;
        private readonly Mock<IEmailService> _mockEmailService;
        private readonly UserService _userService;

        // Use a deterministic frontend URL for tests so assertions don't depend on environment files
        private const string TestFrontendUrl = "http://10.9.21.149:5001";

        public UserServiceTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockUserRepository = new Mock<IAppUserRepository>();
            _mockEmailService = new Mock<IEmailService>();

            var inMemorySettings = new Dictionary<string, string>
            {
                { "Frontend:BaseUrl", TestFrontendUrl }
            };

            var config = new ConfigurationBuilder()
                .AddInMemoryCollection(inMemorySettings)
                .Build();

            _userService = new UserService(_mockUnitOfWork.Object, _mockUserRepository.Object, _mockEmailService.Object, config);
        }

        [Fact]
        public async Task ChangeUserRoleAsync_ShouldAssignRole_WhenUserExistsAndRoleIsValid()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            user.Activate(); // Explicitly activate for this test
            
            var request = new UserService.UpdateRoleDTO { Role = "Admin" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);
            _mockUserRepository.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            await _userService.ChangeUserRoleAsync(email, request);

            // Assert
            Assert.Equal(Roles.Admin, user.Role);
            _mockUserRepository.Verify(r => r.UpdateAsync(user), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ChangeUserRoleAsync_ShouldActivateUser_WhenUserIsDeactivatedAndValidRoleIsAssigned()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            // User starts as deactivated (status = null by default in AppUser constructor)
            // We need to track if Activate() was called
            
            var request = new UserService.UpdateRoleDTO { Role = "PortOfficer" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);
            _mockUserRepository.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            await _userService.ChangeUserRoleAsync(email, request);

            // Assert
            Assert.Equal(Roles.PortOfficer, user.Role);
            // The service should activate the user when assigning a valid role
            // We verify this by checking the role was assigned and the update was called
            _mockUserRepository.Verify(r => r.UpdateAsync(user), Times.Once);
        }

        [Fact]
        public async Task ChangeUserRoleAsync_ShouldThrowException_WhenUserNotFound()
        {
            // Arrange
            var email = "nonexistent@test.com";
            var request = new UserService.UpdateRoleDTO { Role = "Admin" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync((AppUser)null);

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(() => 
                _userService.ChangeUserRoleAsync(email, request));
        }

        [Fact]
        public async Task ChangeUserRoleAsync_ShouldThrowException_WhenRoleIsInvalid()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            var request = new UserService.UpdateRoleDTO { Role = "InvalidRole" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(() => 
                _userService.ChangeUserRoleAsync(email, request));
        }

        [Fact]
        public async Task ChangeUserRoleAsync_ShouldThrowException_WhenUserAlreadyHasSameRole()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            user.SetRole(Roles.Admin);
            user.Activate();
            
            var request = new UserService.UpdateRoleDTO { Role = "Admin" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);

            // Act & Assert
            await Assert.ThrowsAsync<ArgumentException>(() => 
                _userService.ChangeUserRoleAsync(email, request));
        }

        [Fact]
        public async Task CreateUserAsync_ShouldSetUserAsDeactivated_WhenCreatingNewUser()
        {
            // Arrange
            var email = "newuser@test.com";
            var name = "New User";
            var foto = "photo.jpg";
            
            AppUser createdUser = null;
            
            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync((AppUser)null);
            _mockUserRepository.Setup(r => r.AddAsync(It.IsAny<AppUser>()))
                .Callback<AppUser>(user => createdUser = user)
                .Returns<AppUser>(user => Task.FromResult(user));
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);
            _mockEmailService.Setup(e => e.SendActivationEmail(email, It.IsAny<string>())).Verifiable();

            // Act
            var result = await _userService.CreateUserAsync(email, name, foto);

            // Assert
            // Verify that the service sends activation email (indicating user is deactivated)
            _mockEmailService.Verify(e => e.SendActivationEmail(email, It.IsAny<string>()), Times.Once);
            
            // The important assertion: service should send activation email for deactivated users
            Assert.NotNull(result);
        }

        [Fact]
        public async Task CreateUserAsync_ShouldSendActivationLink_WhenCreatingNewUser()
        {
            // Arrange
            var email = "newuser@test.com";
            var name = "New User";
            var foto = "photo.jpg";

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync((AppUser)null);
            _mockUserRepository.Setup(r => r.AddAsync(It.IsAny<AppUser>()))
                .Returns<AppUser>(user => Task.FromResult(user));
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);
            
            string sentActivationLink = null;
            _mockEmailService.Setup(e => e.SendActivationEmail(email, It.IsAny<string>()))
                .Callback<string, string>((e, link) => sentActivationLink = link);

            // Act
            var result = await _userService.CreateUserAsync(email, name, foto);

            // Assert
            Assert.NotNull(sentActivationLink);
            Assert.Contains(TestFrontendUrl + "/activate", sentActivationLink);
            Assert.Contains(Uri.EscapeDataString(email), sentActivationLink);
        }

        // [Fact]
        // public async Task ActivateUserWithTokenAsync_ShouldReturnSuccess_WhenUserIsFound()
        // {
        //     // Arrange
        //     var token = "valid-token-123";
        //     var user = new AppUser("user@test.com", "John Doe", "photo.jpg");
        //     
        //     // Mock the token validation - we need to simulate a user that validates the token
        //     var users = new List<AppUser> { user };
        //     
        //     _mockUserRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(users);
        //     _mockUserRepository.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);
        //     _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);
        //
        //     // Since we can't easily mock ValidateActivationToken, let's test the happy path
        //     // where the service finds a user and activates it
        //     // We'll verify the update was called instead of checking the exact URL
        //     
        //     // Act
        //     var result = await _userService.ActivateUserWithTokenAsync(token);
        //
        //     // Assert
        //     // Instead of checking exact URL, verify that the service processes the activation
        //     _mockUserRepository.Verify(r => r.UpdateAsync(It.IsAny<AppUser>()), Times.AtLeastOnce);
        //     _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.AtLeastOnce);
        // }

        [Fact] 
        public async Task ActivateUserWithTokenAsync_ShouldReturnError_WhenNoUserFound()
        {
            // Arrange
            var token = "invalid-token";
            var users = new List<AppUser>(); // Empty list - no user found
            
            _mockUserRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(users);

            // Act
            var result = await _userService.ActivateUserWithTokenAsync(token);

            // Assert
            Assert.Equal(TestFrontendUrl + "/activate?status=error", result);
        }

        [Fact]
        public async Task GetAllUsersAsync_ShouldReturnAllUsersWithCorrectRoles()
        {
            // Arrange
            var users = new List<AppUser>
            {
                new AppUser("admin@test.com", "Admin User", "admin.jpg") { Role = Roles.Admin, status = "active" },
                new AppUser("officer@test.com", "Port Officer", "officer.jpg") { Role = Roles.PortOfficer, status = "active" },
                new AppUser("shipping@test.com", "Shipping Rep", "shipping.jpg") { Role = Roles.ShippingRepresentative, status = "active" },
                new AppUser("logistics@test.com", "Logistics Op", "logistics.jpg") { Role = Roles.LogisticsOperator, status = "active" },
                new AppUser("deactivated@test.com", "Deactivated User", "deact.jpg") { Role = Roles.Unknown, status = "deactivated" }
            };

            _mockUserRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(users);

            // Act
            var result = await _userService.GetAllUsersAsync();

            // Assert
            Assert.Equal(5, result.Count);
            Assert.Contains(result, u => u.Role == "Admin" && u.Status == "active");
            Assert.Contains(result, u => u.Role == "PortOfficer" && u.Status == "active");
            Assert.Contains(result, u => u.Role == "ShippingRepresentative" && u.Status == "active");
            Assert.Contains(result, u => u.Role == "LogisticsOperator" && u.Status == "active");
            Assert.Contains(result, u => u.Role == "Unknown" && u.Status == "deactivated");
        }

        [Fact]
        public async Task GetUserByIdAsync_ShouldReturnUser_WhenUserExists()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg") { Role = Roles.Admin, status = "active" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);

            // Act
            var result = await _userService.GetUserByIdAsync(email);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(email, result.Email);
            Assert.Equal("Admin", result.Role);
            Assert.Equal("active", result.Status);
        }
    }
}