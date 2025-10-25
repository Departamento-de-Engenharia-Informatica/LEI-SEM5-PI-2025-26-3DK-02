using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.OperatingStaff;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.OperatingStaffTests
{
    public class OperatingStaffServiceTests
    {
        private readonly Mock<IOperatingStaffRepository> _mockRepo;
        private readonly Mock<IUnitOfWork> _mockUnitOfWork;
        private readonly OperatingStaffService _service;

        public OperatingStaffServiceTests()
        {
            _mockRepo = new Mock<IOperatingStaffRepository>();
            _mockUnitOfWork = new Mock<IUnitOfWork>();
            _service = new OperatingStaffService(_mockRepo.Object, _mockUnitOfWork.Object);
        }

        [Fact]
        public async Task AddAsync_WithValidData_ShouldSucceed()
        {
            // Arrange
            var dto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "EMP001",
                ShortName = "John Doe",
                Email = "john.doe@example.com",
                Phone = "+351912345678",
                Qualifications = new List<string> { "Crane Operator", "Forklift" },
                OperationalWindow = "08:00-16:00"
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<OperatingStaff>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);

            Assert.Equal(dto.MechanographicNumber, result.MechanographicNumber);
            Assert.Equal(dto.ShortName, result.ShortName);
            Assert.Equal(dto.Email, result.Email);
            Assert.Equal(dto.Phone, result.Phone);
            Assert.Equal(2, result.Qualifications.Count);
            Assert.Contains("Crane Operator", result.Qualifications);
            Assert.Contains("Forklift", result.Qualifications);
            Assert.Equal(dto.OperationalWindow, result.OperationalWindow);
            Assert.Equal("Available", result.Status); // Default status
            Assert.True(result.Active);
        }

        [Fact]
        public async Task AddAsync_WithEmptyQualifications_ShouldSucceed()
        {
            // Arrange
            var dto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "EMP002",
                ShortName = "Jane Smith",
                Email = "jane.smith@example.com",
                Phone = "+351923456789",
                Qualifications = new List<string>(),
                OperationalWindow = "09:00-17:00"
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<OperatingStaff>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.Empty(result.Qualifications);
        }

        [Fact]
        public async Task AddAsync_WithNullQualifications_ShouldInitializeEmptyList()
        {
            // Arrange
            var dto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "EMP003",
                ShortName = "Bob Wilson",
                Email = "bob.wilson@example.com",
                Phone = "+351934567890",
                Qualifications = null,
                OperationalWindow = "10:00-18:00"
            };

            // Act
            var result = await _service.AddAsync(dto);

            // Assert
            _mockRepo.Verify(x => x.AddAsync(It.IsAny<OperatingStaff>()), Times.Once);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result.Qualifications);
            Assert.Empty(result.Qualifications);
        }

        [Fact]
        public async Task GetAllAsync_WithoutFilter_ShouldReturnAllStaff()
        {
            // Arrange
            var staffList = new List<OperatingStaff>
            {
                new OperatingStaff("EMP001", "John Doe", "john@example.com", "+351912345678",
                    new List<string> { "Crane" }, "08:00-16:00"),
                new OperatingStaff("EMP002", "Jane Smith", "jane@example.com", "+351923456789",
                    new List<string> { "Forklift" }, "09:00-17:00")
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            _mockRepo.Verify(x => x.GetAllAsync(), Times.Once);
            Assert.Equal(2, result.Count);
            Assert.Equal("EMP001", result[0].MechanographicNumber);
            Assert.Equal("EMP002", result[1].MechanographicNumber);
        }

        [Fact]
        public async Task GetAllAsync_WithFilterByMechanographicNumber_ShouldReturnFiltered()
        {
            // Arrange
            var staffList = new List<OperatingStaff>
            {
                new OperatingStaff("EMP001", "John Doe", "john@example.com", "+351912345678",
                    new List<string> { "Crane" }, "08:00-16:00"),
                new OperatingStaff("EMP002", "Jane Smith", "jane@example.com", "+351923456789",
                    new List<string> { "Forklift" }, "09:00-17:00")
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync("EMP001");

            // Assert
            Assert.Single(result);
            Assert.Equal("EMP001", result[0].MechanographicNumber);
        }

        [Fact]
        public async Task GetAllAsync_WithFilterByName_ShouldReturnFiltered()
        {
            // Arrange
            var staffList = new List<OperatingStaff>
            {
                new OperatingStaff("EMP001", "John Doe", "john@example.com", "+351912345678",
                    new List<string> { "Crane" }, "08:00-16:00"),
                new OperatingStaff("EMP002", "Jane Smith", "jane@example.com", "+351923456789",
                    new List<string> { "Forklift" }, "09:00-17:00")
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync("Jane");

            // Assert
            Assert.Single(result);
            Assert.Equal("Jane Smith", result[0].ShortName);
        }

        [Fact]
        public async Task GetAllAsync_WithFilterByQualification_ShouldReturnFiltered()
        {
            // Arrange
            var staffList = new List<OperatingStaff>
            {
                new OperatingStaff("EMP001", "John Doe", "john@example.com", "+351912345678",
                    new List<string> { "Crane" }, "08:00-16:00"),
                new OperatingStaff("EMP002", "Jane Smith", "jane@example.com", "+351923456789",
                    new List<string> { "Forklift" }, "09:00-17:00")
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync("Crane");

            // Assert
            Assert.Single(result);
            Assert.Equal("EMP001", result[0].MechanographicNumber);
        }

        [Fact]
        public async Task GetAllAsync_WithFilterByStatus_ShouldReturnFiltered()
        {
            // Arrange
            var staff1 = new OperatingStaff("EMP001", "John Doe", "john@example.com", "+351912345678",
                new List<string> { "Crane" }, "08:00-16:00", "Available");
            var staff2 = new OperatingStaff("EMP002", "Jane Smith", "jane@example.com", "+351923456789",
                new List<string> { "Forklift" }, "09:00-17:00", "Unavailable");

            var staffList = new List<OperatingStaff> { staff1, staff2 };
            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync("Unavailable");

            // Assert
            Assert.Single(result);
            Assert.Equal("EMP002", result[0].MechanographicNumber);
            Assert.Equal("Unavailable", result[0].Status);
        }

        [Fact]
        public async Task GetAllAsync_WithNoMatches_ShouldReturnEmptyList()
        {
            // Arrange
            var staffList = new List<OperatingStaff>
            {
                new OperatingStaff("EMP001", "John Doe", "john@example.com", "+351912345678",
                    new List<string> { "Crane" }, "08:00-16:00")
            };

            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(staffList);

            // Act
            var result = await _service.GetAllAsync("NonExistent");

            // Assert
            Assert.Empty(result);
        }

        [Fact]
        public async Task GetAllAsync_WithEmptyRepository_ShouldReturnEmptyList()
        {
            // Arrange
            _mockRepo.Setup(x => x.GetAllAsync()).ReturnsAsync(new List<OperatingStaff>());

            // Act
            var result = await _service.GetAllAsync();

            // Assert
            Assert.Empty(result);
        }

        [Fact]
        public async Task UpdateAsync_WithValidData_ShouldSucceed()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            var staff = new OperatingStaff("EMP001", "Old Name", "old@example.com", "+351912345678",
                new List<string> { "Old Qual" }, "08:00-16:00");

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            var dto = new UpdatingOperatingStaffDto
            {
                ShortName = "New Name",
                Email = "new@example.com",
                Phone = "+351923456789",
                Qualifications = new List<string> { "New Qual 1", "New Qual 2" },
                OperationalWindow = "09:00-17:00",
                Status = "Unavailable"
            };

            // Act
            var result = await _service.UpdateAsync(staffId, dto);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.Equal("New Name", result.ShortName);
            Assert.Equal("new@example.com", result.Email);
            Assert.Equal("+351923456789", result.Phone);
            Assert.Equal(2, result.Qualifications.Count);
            Assert.Equal("09:00-17:00", result.OperationalWindow);
            Assert.Equal("Unavailable", result.Status);
        }

        [Fact]
        public async Task UpdateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync((OperatingStaff)null);

            var dto = new UpdatingOperatingStaffDto
            {
                ShortName = "New Name",
                Email = "new@example.com",
                Phone = "+351923456789",
                Qualifications = new List<string> { "Qual" },
                OperationalWindow = "09:00-17:00",
                Status = "Available"
            };

            // Act
            var result = await _service.UpdateAsync(staffId, dto);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task UpdateAsync_WithInactiveStaff_ShouldThrowException()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            var staff = new OperatingStaff("EMP001", "Test Name", "test@example.com", "+351912345678",
                new List<string> { "Qual" }, "08:00-16:00");
            staff.Deactivate();

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            var dto = new UpdatingOperatingStaffDto
            {
                ShortName = "New Name",
                Email = "new@example.com",
                Phone = "+351923456789",
                Qualifications = new List<string> { "Qual" },
                OperationalWindow = "09:00-17:00",
                Status = "Available"
            };

            // Act & Assert
            await Assert.ThrowsAsync<BusinessRuleValidationException>(
                () => _service.UpdateAsync(staffId, dto)
            );
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }
        
        [Fact]
        public async Task DeactivateAsync_WithExistingStaff_ShouldSucceed()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            var staff = new OperatingStaff("EMP001", "Test Name", "test@example.com", "+351912345678",
                new List<string> { "Qual" }, "08:00-16:00");
            Assert.True(staff.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            // Act
            var result = await _service.DeactivateAsync(staffId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.False(result.Active);
        }

        [Fact]
        public async Task DeactivateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync((OperatingStaff)null);

            // Act
            var result = await _service.DeactivateAsync(staffId);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task DeactivateAsync_WhenAlreadyInactive_ShouldRemainInactive()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            var staff = new OperatingStaff("EMP001", "Test Name", "test@example.com", "+351912345678",
                new List<string> { "Qual" }, "08:00-16:00");
            staff.Deactivate();
            Assert.False(staff.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            // Act
            var result = await _service.DeactivateAsync(staffId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.False(result.Active);
        }

        [Fact]
        public async Task ReactivateAsync_WithInactiveStaff_ShouldSucceed()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            var staff = new OperatingStaff("EMP001", "Test Name", "test@example.com", "+351912345678",
                new List<string> { "Qual" }, "08:00-16:00");
            staff.Deactivate();
            Assert.False(staff.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            // Act
            var result = await _service.ReactivateAsync(staffId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.True(result.Active);
        }

        [Fact]
        public async Task ReactivateAsync_WithNonExistingId_ShouldReturnNull()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync((OperatingStaff)null);

            // Act
            var result = await _service.ReactivateAsync(staffId);

            // Assert
            Assert.Null(result);
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Never);
        }

        [Fact]
        public async Task ReactivateAsync_WhenAlreadyActive_ShouldRemainActive()
        {
            // Arrange
            var staffId = new OperatingStaffId(Guid.NewGuid());
            var staff = new OperatingStaff("EMP001", "Test Name", "test@example.com", "+351912345678",
                new List<string> { "Qual" }, "08:00-16:00");
            Assert.True(staff.Active);

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            // Act
            var result = await _service.ReactivateAsync(staffId);

            // Assert
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.Once);
            Assert.NotNull(result);
            Assert.True(result.Active);
        }

        [Fact]
        public async Task CompleteWorkflow_CreateUpdateDeactivateReactivate_ShouldWorkCorrectly()
        {
            // Arrange - Create
            var createDto = new CreatingOperatingStaffDto
            {
                MechanographicNumber = "EMP-WORKFLOW",
                ShortName = "Workflow Test",
                Email = "workflow@example.com",
                Phone = "+351912345678",
                Qualifications = new List<string> { "Qual1" },
                OperationalWindow = "08:00-16:00"
            };

            var createdResult = await _service.AddAsync(createDto);
            Assert.NotNull(createdResult);
            Assert.True(createdResult.Active);

            var staffId = new OperatingStaffId(createdResult.Id);
            var staff = new OperatingStaff(
                createDto.MechanographicNumber,
                createDto.ShortName,
                createDto.Email,
                createDto.Phone,
                createDto.Qualifications,
                createDto.OperationalWindow
            );

            _mockRepo.Setup(x => x.GetByIdAsync(staffId)).ReturnsAsync(staff);

            // Act - Update
            var updateDto = new UpdatingOperatingStaffDto
            {
                ShortName = "Updated Name",
                Email = "updated@example.com",
                Phone = "+351923456789",
                Qualifications = new List<string> { "Qual1", "Qual2" },
                OperationalWindow = "09:00-17:00",
                Status = "Unavailable"
            };

            var updatedResult = await _service.UpdateAsync(staffId, updateDto);
            Assert.NotNull(updatedResult);
            Assert.Equal("Updated Name", updatedResult.ShortName);

            // Act - Deactivate
            var deactivatedResult = await _service.DeactivateAsync(staffId);
            Assert.NotNull(deactivatedResult);
            
            // Update mock to return deactivated staff
            staff.Deactivate();

            // Act - Reactivate
            var reactivatedResult = await _service.ReactivateAsync(staffId);
            Assert.NotNull(reactivatedResult);

            // Verify all operations were committed
            _mockUnitOfWork.Verify(x => x.CommitAsync(), Times.AtLeast(4));
        }
    }
}
