using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Moq;
using Xunit;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.ShippingAgentRepresentativeTests
{
    public class ShippingAgentRepresentativeServiceTests
    {
        private readonly Mock<IShippingAgentRepresentativeRepository> _repoMock;
        private readonly Mock<IUnitOfWork> _unitOfWorkMock;
        private readonly ShippingAgentRepresentativeService _service;

        public ShippingAgentRepresentativeServiceTests()
        {
            _repoMock = new Mock<IShippingAgentRepresentativeRepository>();
            _unitOfWorkMock = new Mock<IUnitOfWork>();
            _service = new ShippingAgentRepresentativeService(_unitOfWorkMock.Object, _repoMock.Object);
        }

        [Fact]
        public async Task AddAsync_ShouldAddRepresentative()
        {
            // Arrange
            var dto = new CreatingShippingAgentRepresentativeDTO
            {
                CitizenId = "12345",
                Name = "John Doe",
                Nationality = "Portuguese",
                Email = "john.doe@example.com",
                PhoneNumber = 912345678
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _repoMock.Verify(r => r.AddAsync(It.IsAny<ShippingAgentRepresentative>()), Times.Once);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);

            Assert.Equal("John Doe", result.Name);
            Assert.Equal("12345", result.CitizenId);
            Assert.True(result.Active);
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllRepresentatives()
        {
            // Arrange
            var reps = new List<ShippingAgentRepresentative>
            {
                new ShippingAgentRepresentative("123", "John", "Portuguese", "john@example.com", 912345678),
                new ShippingAgentRepresentative("456", "Jane", "Portuguese", "jane@example.com", 987654321)
            };
            _repoMock.Setup(r => r.GetAllAsync()).ReturnsAsync(reps);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Equal(2, result.Count);
        }

        [Fact]
        public async Task GetByIdAsync_WhenExists_ShouldReturnRepresentative()
        {
            var rep = new ShippingAgentRepresentative("123", "John", "Portuguese", "john@example.com", 912345678);
            _repoMock.Setup(r => r.GetByIdAsync(rep.Id)).ReturnsAsync(rep);

            var result = await _service.GetByIdAsync(rep.Id);

            Assert.NotNull(result);
            Assert.Equal("John", result.Name);
        }

        [Fact]
        public async Task GetByIdAsync_WhenNotExists_ShouldReturnNull()
        {
            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<ShippingAgentRepresentativeId>())).ReturnsAsync((ShippingAgentRepresentative)null);

            var result = await _service.GetByIdAsync(new ShippingAgentRepresentativeId(Guid.NewGuid()));

            Assert.Null(result);
        }

        [Fact]
        public async Task InactivateAsync_ShouldMarkRepresentativeInactive()
        {
            var rep = new ShippingAgentRepresentative("123", "John", "Portuguese", "john@example.com", 912345678);
            _repoMock.Setup(r => r.GetByIdAsync(rep.Id)).ReturnsAsync(rep);

            var result = await _service.InactivateAsync(rep.Id);

            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
            Assert.False(result.Active);
        }

        [Fact]
        public async Task ChangeEmailAsync_ShouldUpdateEmail()
        {
            var rep = new ShippingAgentRepresentative("123", "John", "Portuguese", "john@example.com", 912345678);
            _repoMock.Setup(r => r.GetByIdAsync(rep.Id)).ReturnsAsync(rep);

            var result = await _service.ChangeEmailAsync(rep.Id, "new.email@example.com");

            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
            Assert.Equal("new.email@example.com", result.Email);
        }

        [Fact]
        public async Task ChangePhoneNumberAsync_ShouldUpdatePhoneNumber()
        {
            var rep = new ShippingAgentRepresentative("123", "John", "Portuguese", "john@example.com", 912345678);
            _repoMock.Setup(r => r.GetByIdAsync(rep.Id)).ReturnsAsync(rep);

            var result = await _service.ChangePhoneNumberAsync(rep.Id, 987654321);

            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
            Assert.Equal(987654321, result.PhoneNumber);
        }
    }
}
