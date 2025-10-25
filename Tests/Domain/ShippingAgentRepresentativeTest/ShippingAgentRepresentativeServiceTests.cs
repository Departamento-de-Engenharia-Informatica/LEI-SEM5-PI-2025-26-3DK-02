using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Moq;
using Xunit;

// Domínio
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.ShippingAgentRepresentative;

// Alias para evitar conflito de namespace
using RepEntity = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;
using RepId = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentativeId;

namespace DDDSample1.Tests.Domain.ShippingAgentRepresentativeTest
{
    public class ShippingAgentRepresentativeServiceTests
    {
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly Mock<IShippingAgentRepresentativeRepository> _mockRepo;
        private readonly ShippingAgentRepresentativeService _service;

        public ShippingAgentRepresentativeServiceTests()
        {
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _mockRepo = new Mock<IShippingAgentRepresentativeRepository>();

            // ❌ Ignoramos o ShippingAgentRepository
            _service = new ShippingAgentRepresentativeService(
                _mockUnitOfWork.Object,
                _mockRepo.Object,
                null // ShippingAgentRepository passado como null
            );
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnListOfRepresentatives()
        {
            var representative = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<RepEntity> { representative });

            var result = await _service.GetAllAsync();

            Assert.Single(result);
            Assert.Equal("John Doe", result[0].Name);
            Assert.Null(result[0].ShippingAgentId);
        }

        [Fact]
public async Task AddAsync_ShouldCreateRepresentativeWithNullAgent()
{
    var dto = new CreatingShippingAgentRepresentativeDTO
    {
        CitizenId = "12345",
        Name = "John Doe",
        Nationality = "Portuguese",
        Email = "john@example.com",
        PhoneNumber = 912345678,
        ShippingAgentId = null // sempre null
    };

    // Setup do repositório para devolver o próprio representante
    _mockRepo.Setup(r => r.AddAsync(It.IsAny<RepEntity>()))
             .ReturnsAsync((RepEntity entity) => entity);

    var result = await _service.AddAsync(dto);

    Assert.NotNull(result);
    Assert.Equal("John Doe", result.Name);
    Assert.Null(result.ShippingAgentId);
    _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
}


        [Fact]
        public async Task GetByIdAsync_ShouldReturnRepresentative_WhenExists()
        {
            var id = new RepId(Guid.NewGuid());
            var representative = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(representative);

            var result = await _service.GetByIdAsync(id);

            Assert.NotNull(result);
            Assert.Equal("John Doe", result.Name);
            Assert.Null(result.ShippingAgentId);
        }

        [Fact]
        public async Task GetByIdAsync_ShouldReturnNull_WhenNotExists()
        {
            var id = new RepId(Guid.NewGuid());
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync((RepEntity)null);

            var result = await _service.GetByIdAsync(id);

            Assert.Null(result);
        }

        [Fact]
        public async Task InactivateAsync_ShouldMarkAsInactive()
        {
            var id = new RepId(Guid.NewGuid());
            var rep = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            var result = await _service.InactivateAsync(id);

            Assert.NotNull(result);
            Assert.False(result.Active);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ChangeEmailAsync_ShouldUpdateEmail()
        {
            var id = new RepId(Guid.NewGuid());
            var rep = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            var result = await _service.ChangeEmailAsync(id, "newemail@example.com");

            Assert.Equal("newemail@example.com", result.Email);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ChangePhoneNumberAsync_ShouldUpdatePhone()
        {
            var id = new RepId(Guid.NewGuid());
            var rep = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            var result = await _service.ChangePhoneNumberAsync(id, 987654321);

            Assert.Equal(987654321, result.PhoneNumber);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ChangeNameAsync_ShouldUpdateName()
        {
            var id = new RepId(Guid.NewGuid());
            var rep = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            var result = await _service.ChangeNameAsync(id, "Jane Doe");

            Assert.Equal("Jane Doe", result.Name);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task ChangeCitizenIdAsync_ShouldUpdateCitizenId()
        {
            var id = new RepId(Guid.NewGuid());
            var rep = CreateSampleRepresentative();
            _mockRepo.Setup(r => r.GetByIdAsync(id)).ReturnsAsync(rep);

            var result = await _service.ChangeCitizenIdAsync(id, "98765");

            Assert.Equal("98765", result.CitizenId);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);
        }

        // 🔹 Helper: cria representante sempre com ShippingAgent nulo
        private RepEntity CreateSampleRepresentative()
        {
            return new RepEntity(
                "12345",
                "John Doe",
                "Portuguese",
                "john@example.com",
                912345678,
                null // sempre null
            );
        }
    }
}
