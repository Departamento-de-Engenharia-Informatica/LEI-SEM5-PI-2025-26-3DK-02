using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using Moq;
using Microsoft.AspNetCore.Mvc;
using DDDSample1.Domain.Authentication;
using DDDSample1.Domain.Shared;
using DDDSample1.Controllers;
using Microsoft.Extensions.Configuration;


namespace DDDSample1.Tests.Integration.Controllers
{
    public class UserControllerSystemTests : IDisposable
    {
        private readonly Mock<IAppUserRepository> _mockUserRepository;
        private readonly Mock<IEmailService> _mockEmailService;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly UserService _userService;
        private readonly UserController _controller;

        public UserControllerSystemTests()
        {
            _mockUserRepository = new Mock<IAppUserRepository>();
            _mockEmailService = new Mock<IEmailService>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            
            // Provide a minimal IConfiguration to satisfy the UserService constructor
            var config = new ConfigurationBuilder().Build();
            _userService = new UserService(_mockUnitOfWork.Object, _mockUserRepository.Object, _mockEmailService.Object, config);
            _controller = new UserController(_userService);
        }

        [Fact]
        public async Task ChangeRole_ShouldReturnNoContent_WhenRoleAssignmentIsSuccessful()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            user.Activate();
            
            var request = new UserService.UpdateRoleDTO { Role = "Admin" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);
            _mockUserRepository.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _controller.ChangeRole(email, request);

            // Assert
            Assert.IsType<NoContentResult>(result);
            _mockUserRepository.Verify(r => r.UpdateAsync(user), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ChangeRole_ShouldReturnBadRequest_WhenUserNotFound()
        {
            // Arrange
            var email = "nonexistent@test.com";
            var request = new UserService.UpdateRoleDTO { Role = "Admin" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync((AppUser)null);

            // Act
            var result = await _controller.ChangeRole(email, request);

            // Assert
            var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
            Assert.Contains("não encontrado", badRequestResult.Value.ToString());
        }

        [Fact]
        public async Task ChangeRole_ShouldReturnBadRequest_WhenInvalidRoleProvided()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            var request = new UserService.UpdateRoleDTO { Role = "InvalidRole" };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);

            // Act
            var result = await _controller.ChangeRole(email, request);

            // Assert
            var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
            Assert.Contains("não é válida", badRequestResult.Value.ToString());
        }

        [Fact]
        public async Task CreateUser_ShouldReturnCreated_WhenUserIsSuccessfullyCreated()
        {
            // Arrange
            var request = new UserController.CreateUserRequest
            {
                Email = "newuser@test.com",
                Name = "New User",
                Foto = "photo.jpg"
            };

            _mockUserRepository.Setup(r => r.GetByEmailAsync(request.Email)).ReturnsAsync((AppUser)null);
            _mockUserRepository.Setup(r => r.AddAsync(It.IsAny<AppUser>()))
                .Returns<AppUser>(user => Task.FromResult(user));
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);
            _mockEmailService.Setup(e => e.SendActivationEmail(It.IsAny<string>(), It.IsAny<string>())).Verifiable();

            // Act
            var result = await _controller.CreateUser(request);

            // Assert
            var createdResult = Assert.IsType<CreatedAtActionResult>(result);
            _mockEmailService.Verify(e => e.SendActivationEmail(request.Email, It.IsAny<string>()), Times.Once);
        }

        [Fact]
        public async Task GetAllUsers_ShouldReturnAllUsersWithRoles()
        {
            // Arrange
            var users = new List<AppUser>
            {
                new AppUser("admin@test.com", "Admin User", "admin.jpg") { Role = Roles.Admin, status = "active" },
                new AppUser("officer@test.com", "Port Officer", "officer.jpg") { Role = Roles.PortOfficer, status = "active" },
                new AppUser("shipping@test.com", "Shipping Rep", "shipping.jpg") { Role = Roles.ShippingRepresentative, status = "active" },
                new AppUser("logistics@test.com", "Logistics Op", "logistics.jpg") { Role = Roles.LogisticsOperator, status = "active" }
            };

            _mockUserRepository.Setup(r => r.GetAllAsync()).ReturnsAsync(users);

            // Act
            var result = await _controller.GetAllUsers();

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result);
            var userDtos = Assert.IsType<List<UserService.UserDto>>(okResult.Value);
            
            Assert.Equal(4, userDtos.Count);
            Assert.Contains(userDtos, u => u.Role == "Admin" && u.Status == "active");
            Assert.Contains(userDtos, u => u.Role == "PortOfficer" && u.Status == "active");
        }

        [Fact]
        public async Task ActivateByEmail_ShouldReturnNoContent_WhenUserIsActivated()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            // User starts as deactivated

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);
            _mockUserRepository.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _controller.ActivateByEmail(email);

            // Assert
            Assert.IsType<NoContentResult>(result);
            Assert.Equal("active", user.status);
        }

        [Fact]
        public async Task Deactivate_ShouldReturnNoContent_WhenUserIsDeactivated()
        {
            // Arrange
            var email = "user@test.com";
            var user = new AppUser(email, "John Doe", "photo.jpg");
            user.Activate(); // Start as active

            _mockUserRepository.Setup(r => r.GetByEmailAsync(email)).ReturnsAsync(user);
            _mockUserRepository.Setup(r => r.UpdateAsync(user)).Returns(Task.CompletedTask);
            _mockUnitOfWork.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _controller.Deactivate(email);

            // Assert
            Assert.IsType<NoContentResult>(result);
            Assert.Equal("deactivated", user.status);
        }

        public void Dispose()
        {
            // Cleanup if needed
        }
    }
}