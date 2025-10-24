using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.Shared;
using SARep = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;

namespace Tests.Domain.ShippingAgentTests
{
    public class ShippingAgentServiceTests
    {
        private readonly Mock<IShippingAgentRepository> _mockAgentRepo;
        private readonly Mock<IShippingAgentRepresentativeRepository> _mockRepRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly ShippingAgentService _service;

        public ShippingAgentServiceTests()
        {
            _mockAgentRepo = new Mock<IShippingAgentRepository>();
            _mockRepRepo = new Mock<IShippingAgentRepresentativeRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();

            _service = new ShippingAgentService(
                _mockAgentRepo.Object,
                _mockRepRepo.Object,
                _mockUnitOfWork.Object
            );
        }

        [Fact]
        public async Task RegisterAsync_ShouldCreateAgent_WhenDataIsValid()
        {
            // Arrange
            var repId = Guid.NewGuid().ToString();
            var representative = new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", "+351912345678");

            _mockRepRepo.Setup(r => r.GetByIdAsync(It.IsAny<ShippingAgentRepresentativeId>()))
                        .ReturnsAsync(representative);

            var dto = new CreatingShippingAgentDto
            {
                LegalName = "Porto Shipping Ltd.",
                AlternativeName = "PSL",
                Address = "Rua das Docas 10, Porto",
                TaxNumber = "PT123456789",
                RepresentativeIds = new List<string> { repId }
            };

            // Act
            var result = await _service.RegisterAsync(dto);

            // Assert
            _mockAgentRepo.Verify(r => r.AddAsync(It.IsAny<ShippingAgent>()), Times.Once);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Once);

            Assert.Equal("Porto Shipping Ltd.", result.LegalName);
            Assert.Equal("PT123456789", result.TaxNumber);
        }

        [Fact]
        public async Task RegisterAsync_ShouldThrow_WhenRepresentativeNotFound()
        {
            // Arrange
            _mockRepRepo.Setup(r => r.GetByIdAsync(It.IsAny<ShippingAgentRepresentativeId>()))
                        .ReturnsAsync((SARep)null);

            var dto = new CreatingShippingAgentDto
            {
                LegalName = "Porto Shipping Ltd.",
                AlternativeName = "PSL",
                Address = "Rua das Docas 10, Porto",
                TaxNumber = "PT123456789",
                RepresentativeIds = new List<string> { Guid.NewGuid().ToString() }
            };

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.RegisterAsync(dto));

            _mockAgentRepo.Verify(r => r.AddAsync(It.IsAny<ShippingAgent>()), Times.Never);
            _mockUnitOfWork.Verify(u => u.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnListOfAgents()
        {
            // Arrange
            var rep = new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", "+351912345678");
            var agents = new List<ShippingAgent>
            {
                new ShippingAgent("Porto Shipping", "PSL", "Rua das Docas 10", "PT123456789", new List<SARep>{ rep }),
                new ShippingAgent("Lisboa Cargo", "LC", "Av. Portuária 20", "PT987654321", new List<SARep>{ rep })
            };

            _mockAgentRepo.Setup(r => r.GetAllAsync()).ReturnsAsync(agents);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockAgentRepo.Verify(r => r.GetAllAsync(), Times.Once);
            Assert.Equal(2, result.Count);
        }
    }
}
