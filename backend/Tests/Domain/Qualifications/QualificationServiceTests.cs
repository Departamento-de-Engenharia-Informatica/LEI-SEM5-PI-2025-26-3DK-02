using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.Qualifications;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Tests.Domain.Qualifications
{
    public class QualificationServiceTests
    {
        private readonly Mock<IQualificationRepository> _repoMock;
        private readonly Mock<IUnitOfWork> _unitOfWorkMock;
        private readonly QualificationService _service;

        public QualificationServiceTests()
        {
            _repoMock = new Mock<IQualificationRepository>();
            _unitOfWorkMock = new Mock<IUnitOfWork>();
            _service = new QualificationService(_repoMock.Object, _unitOfWorkMock.Object);
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnListOfQualificationDto()
        {
            // Arrange
            var qualifications = new List<Qualification>
            {
                new Qualification("Qualification A"),
                new Qualification("Qualification B")
            };

            _repoMock.Setup(r => r.GetAllAsync())
                     .ReturnsAsync(qualifications);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.NotNull(result);
            Assert.Equal(2, result.Count);
            Assert.Contains(result, q => q.Name == "Qualification A");
            Assert.Contains(result, q => q.Name == "Qualification B");
        }

        [Fact]
        public async Task GetByIdAsync_ShouldReturnQualificationDto_WhenFound()
        {
            // Arrange
            var qualification = new Qualification("Qualification A");
            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<QualificationCode>()))
                     .ReturnsAsync(qualification);

            // Act
            var result = await _service.GetByIdAsync(qualification.Id);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Qualification A", result.Name);
        }

        [Fact]
        public async Task GetByIdAsync_ShouldReturnNull_WhenNotFound()
        {
            // Arrange
            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<QualificationCode>()))
                     .ReturnsAsync((Qualification)null);

            // Act
            var result = await _service.GetByIdAsync(new QualificationCode(Guid.NewGuid()));

            // Assert
            Assert.Null(result);
        }

        [Fact]
        public async Task AddAsync_ShouldAddQualificationAndCommit()
        {
            // Arrange
            var dto = new CreatingQualificationDto { Name = "New Qualification" };

            _repoMock.Setup(r => r.AddAsync(It.IsAny<Qualification>()))
                     .Returns((Qualification q) => Task.FromResult(q));

            _unitOfWorkMock.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("New Qualification", result.Name);
            _repoMock.Verify(r => r.AddAsync(It.IsAny<Qualification>()), Times.Once);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_ShouldUpdateQualificationAndCommit_WhenFound()
        {
            // Arrange
            var qualification = new Qualification("Old Name");
            var dto = new QualificationDto
            {
                Id = qualification.Id.AsGuid(),
                Name = "Updated Name",
                Active = true
            };

            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<QualificationCode>()))
                     .ReturnsAsync(qualification);

            _unitOfWorkMock.Setup(u => u.CommitAsync()).ReturnsAsync(1);

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("Updated Name", result.Name);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Once);
        }

        [Fact]
        public async Task UpdateAsync_ShouldReturnNull_WhenQualificationNotFound()
        {
            // Arrange
            var dto = new QualificationDto
            {
                Id = Guid.NewGuid(),
                Name = "Updated Name",
                Active = true
            };

            _repoMock.Setup(r => r.GetByIdAsync(It.IsAny<QualificationCode>()))
                     .ReturnsAsync((Qualification)null);

            // Act
            var result = await _service.UpdateAsync(dto);

            // Assert
            Assert.Null(result);
            _unitOfWorkMock.Verify(u => u.CommitAsync(), Times.Never);
        }
    }
}
