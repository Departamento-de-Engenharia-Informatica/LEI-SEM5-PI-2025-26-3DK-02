using DDDSample1.Domain.OperatingStaff;
using DDDSample1.Domain.Shared;
using Xunit;
using Xunit.Abstractions;
using System;
using System.Collections.Generic;

namespace Tests.Domain.OperatingStaffTests
{
    public class OperatingStaffTests
    {
        private readonly ITestOutputHelper _output;

        public OperatingStaffTests(ITestOutputHelper output)
        {
            _output = output;
        }

        [Fact]
        public void CreateOperatingStaff_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var mechanographicNumber = "EMP001";
            var shortName = "John Doe";
            var email = "john.doe@example.com";
            var phone = "+351912345678";
            var qualifications = new List<string> { "Crane Operator", "Forklift" };
            var operationalWindow = "08:00-16:00";
            var status = "Available";

            // Act
            var staff = new OperatingStaff(mechanographicNumber, shortName, email, phone, 
                                          qualifications, operationalWindow, status);

            // Assert
            Assert.Equal(mechanographicNumber, staff.MechanographicNumber);
            Assert.Equal(shortName, staff.ShortName);
            Assert.Equal(email, staff.Email);
            Assert.Equal(phone, staff.Phone);
            Assert.Equal(2, staff.Qualifications.Count);
            Assert.Contains("Crane Operator", staff.Qualifications);
            Assert.Contains("Forklift", staff.Qualifications);
            Assert.Equal(operationalWindow, staff.OperationalWindow);
            Assert.Equal(status, staff.Status);
            Assert.True(staff.Active);

            _output.WriteLine($"Operating Staff created: {staff.MechanographicNumber} - {staff.ShortName}");
        }

        [Fact]
        public void CreateOperatingStaff_WithDefaultStatus_ShouldBeAvailable()
        {
            // Arrange
            var mechanographicNumber = "EMP002";
            var shortName = "Jane Smith";
            var email = "jane.smith@example.com";
            var phone = "+351923456789";
            var qualifications = new List<string> { "Safety Inspector" };
            var operationalWindow = "09:00-17:00";

            // Act
            var staff = new OperatingStaff(mechanographicNumber, shortName, email, phone, 
                                          qualifications, operationalWindow);

            // Assert
            Assert.Equal("Available", staff.Status);
            Assert.True(staff.Active);
        }

        [Fact]
        public void CreateOperatingStaff_WithNullQualifications_ShouldInitializeEmptyList()
        {
            // Arrange
            var mechanographicNumber = "EMP003";
            var shortName = "Bob Wilson";
            var email = "bob.wilson@example.com";
            var phone = "+351934567890";
            List<string> qualifications = null;
            var operationalWindow = "10:00-18:00";

            // Act
            var staff = new OperatingStaff(mechanographicNumber, shortName, email, phone, 
                                          qualifications, operationalWindow);

            // Assert
            Assert.NotNull(staff.Qualifications);
            Assert.Empty(staff.Qualifications);
        }

        [Fact]
        public void CreateOperatingStaff_WithEmptyQualifications_ShouldSucceed()
        {
            // Arrange
            var mechanographicNumber = "EMP004";
            var shortName = "Alice Brown";
            var email = "alice.brown@example.com";
            var phone = "+351945678901";
            var qualifications = new List<string>();
            var operationalWindow = "08:00-16:00";

            // Act
            var staff = new OperatingStaff(mechanographicNumber, shortName, email, phone, 
                                          qualifications, operationalWindow);

            // Assert
            Assert.NotNull(staff.Qualifications);
            Assert.Empty(staff.Qualifications);
        }

        [Fact]
        public void CreateOperatingStaff_WithMultipleQualifications_ShouldStoreAll()
        {
            // Arrange
            var mechanographicNumber = "EMP005";
            var shortName = "Charlie Davis";
            var email = "charlie.davis@example.com";
            var phone = "+351956789012";
            var qualifications = new List<string> 
            { 
                "Crane Operator", 
                "Forklift", 
                "Safety Inspector",
                "Container Handler"
            };
            var operationalWindow = "06:00-14:00";

            // Act
            var staff = new OperatingStaff(mechanographicNumber, shortName, email, phone, 
                                          qualifications, operationalWindow);

            // Assert
            Assert.Equal(4, staff.Qualifications.Count);
            Assert.Contains("Crane Operator", staff.Qualifications);
            Assert.Contains("Forklift", staff.Qualifications);
            Assert.Contains("Safety Inspector", staff.Qualifications);
            Assert.Contains("Container Handler", staff.Qualifications);
        }

        [Fact]
        public void UpdateInfo_WithValidParameters_ShouldSucceed()
        {
            // Arrange
            var staff = new OperatingStaff("EMP006", "Old Name", "old@example.com", 
                                          "+351967890123", new List<string> { "Old Qual" }, "08:00-16:00");
            var newShortName = "New Name";
            var newEmail = "new@example.com";
            var newPhone = "+351978901234";
            var newQualifications = new List<string> { "New Qual 1", "New Qual 2" };
            var newOperationalWindow = "09:00-17:00";
            var newStatus = "Unavailable";

            // Act
            staff.UpdateInfo(newShortName, newEmail, newPhone, newQualifications, 
                           newOperationalWindow, newStatus);

            // Assert
            Assert.Equal(newShortName, staff.ShortName);
            Assert.Equal(newEmail, staff.Email);
            Assert.Equal(newPhone, staff.Phone);
            Assert.Equal(2, staff.Qualifications.Count);
            Assert.Contains("New Qual 1", staff.Qualifications);
            Assert.Contains("New Qual 2", staff.Qualifications);
            Assert.Equal(newOperationalWindow, staff.OperationalWindow);
            Assert.Equal(newStatus, staff.Status);
        }

        [Fact]
        public void UpdateInfo_WithNullQualifications_ShouldKeepExisting()
        {
            // Arrange
            var originalQualifications = new List<string> { "Original Qual 1", "Original Qual 2" };
            var staff = new OperatingStaff("EMP007", "Test Name", "test@example.com", 
                                          "+351989012345", originalQualifications, "08:00-16:00");

            // Act
            staff.UpdateInfo("Updated Name", "updated@example.com", "+351990123456", 
                           null, "09:00-17:00", "Available");

            // Assert
            Assert.Equal(2, staff.Qualifications.Count);
            Assert.Contains("Original Qual 1", staff.Qualifications);
            Assert.Contains("Original Qual 2", staff.Qualifications);
        }

        [Fact]
        public void UpdateInfo_WhenInactive_ShouldThrowException()
        {
            // Arrange
            var staff = new OperatingStaff("EMP008", "Test Name", "test@example.com", 
                                          "+351901234567", new List<string> { "Qual" }, "08:00-16:00");
            staff.Deactivate();

            // Act & Assert
            var exception = Assert.Throws<BusinessRuleValidationException>(
                () => staff.UpdateInfo("New Name", "new@example.com", "+351912345678", 
                                      new List<string> { "New Qual" }, "09:00-17:00", "Available")
            );
            Assert.Equal("Cannot update an inactive staff member.", exception.Message);
        }

        [Fact]
        public void UpdateInfo_ChangingStatus_ShouldSucceed()
        {
            // Arrange
            var staff = new OperatingStaff("EMP009", "Test Name", "test@example.com", 
                                          "+351923456789", new List<string> { "Qual" }, "08:00-16:00", "Available");
            Assert.Equal("Available", staff.Status);

            // Act
            staff.UpdateInfo("Test Name", "test@example.com", "+351923456789", 
                           new List<string> { "Qual" }, "08:00-16:00", "Unavailable");

            // Assert
            Assert.Equal("Unavailable", staff.Status);
        }

        [Fact]
        public void UpdateInfo_ChangingOperationalWindow_ShouldSucceed()
        {
            // Arrange
            var staff = new OperatingStaff("EMP010", "Test Name", "test@example.com", 
                                          "+351934567890", new List<string> { "Qual" }, "08:00-16:00");
            Assert.Equal("08:00-16:00", staff.OperationalWindow);

            // Act
            staff.UpdateInfo("Test Name", "test@example.com", "+351934567890", 
                           new List<string> { "Qual" }, "06:00-14:00", "Available");

            // Assert
            Assert.Equal("06:00-14:00", staff.OperationalWindow);
        }

        [Fact]
        public void UpdateInfo_AddingQualifications_ShouldSucceed()
        {
            // Arrange
            var staff = new OperatingStaff("EMP011", "Test Name", "test@example.com", 
                                          "+351945678901", new List<string> { "Qual1" }, "08:00-16:00");
            Assert.Single(staff.Qualifications);

            // Act
            staff.UpdateInfo("Test Name", "test@example.com", "+351945678901", 
                           new List<string> { "Qual1", "Qual2", "Qual3" }, "08:00-16:00", "Available");

            // Assert
            Assert.Equal(3, staff.Qualifications.Count);
        }

        [Fact]
        public void UpdateInfo_RemovingQualifications_ShouldSucceed()
        {
            // Arrange
            var staff = new OperatingStaff("EMP012", "Test Name", "test@example.com", 
                                          "+351956789012", new List<string> { "Qual1", "Qual2", "Qual3" }, "08:00-16:00");
            Assert.Equal(3, staff.Qualifications.Count);

            // Act
            staff.UpdateInfo("Test Name", "test@example.com", "+351956789012", 
                           new List<string> { "Qual1" }, "08:00-16:00", "Available");

            // Assert
            Assert.Single(staff.Qualifications);
            Assert.Contains("Qual1", staff.Qualifications);
        } 

        [Fact]
        public void Deactivate_WhenActive_ShouldSetActiveToFalse()
        {
            // Arrange
            var staff = new OperatingStaff("EMP013", "Test Name", "test@example.com", 
                                          "+351967890123", new List<string> { "Qual" }, "08:00-16:00");
            Assert.True(staff.Active);

            // Act
            staff.Deactivate();

            // Assert
            Assert.False(staff.Active);
        }

        [Fact]
        public void Deactivate_WhenAlreadyInactive_ShouldRemainInactive()
        {
            // Arrange
            var staff = new OperatingStaff("EMP014", "Test Name", "test@example.com", 
                                          "+351978901234", new List<string> { "Qual" }, "08:00-16:00");
            staff.Deactivate();
            Assert.False(staff.Active);

            // Act
            staff.Deactivate();

            // Assert
            Assert.False(staff.Active);
        }

        [Fact]
        public void Reactivate_WhenInactive_ShouldSetActiveToTrue()
        {
            // Arrange
            var staff = new OperatingStaff("EMP015", "Test Name", "test@example.com", 
                                          "+351989012345", new List<string> { "Qual" }, "08:00-16:00");
            staff.Deactivate();
            Assert.False(staff.Active);

            // Act
            staff.Reactivate();

            // Assert
            Assert.True(staff.Active);
        }

        [Fact]
        public void Reactivate_WhenAlreadyActive_ShouldRemainActive()
        {
            // Arrange
            var staff = new OperatingStaff("EMP016", "Test Name", "test@example.com", 
                                          "+351990123456", new List<string> { "Qual" }, "08:00-16:00");
            Assert.True(staff.Active);

            // Act
            staff.Reactivate();

            // Assert
            Assert.True(staff.Active);
        }

        [Fact]
        public void CompleteWorkflow_CreateUpdateDeactivateReactivate_ShouldWorkCorrectly()
        {
            // Arrange & Act - Create
            var staff = new OperatingStaff("EMP017", "John Doe", "john@example.com", 
                                          "+351901234567", new List<string> { "Crane" }, "08:00-16:00");
            
            Assert.Equal("John Doe", staff.ShortName);
            Assert.Equal("Available", staff.Status);
            Assert.True(staff.Active);

            // Act - Update
            staff.UpdateInfo("John D. Doe", "john.d@example.com", "+351901234567", 
                           new List<string> { "Crane", "Forklift" }, "09:00-17:00", "Unavailable");
            
            Assert.Equal("John D. Doe", staff.ShortName);
            Assert.Equal("Unavailable", staff.Status);
            Assert.Equal(2, staff.Qualifications.Count);

            // Act - Deactivate
            staff.Deactivate();
            Assert.False(staff.Active);

            // Verify cannot update when inactive
            Assert.Throws<BusinessRuleValidationException>(
                () => staff.UpdateInfo("Test", "test@example.com", "+351912345678", 
                                      new List<string>(), "08:00-16:00", "Available")
            );

            // Act - Reactivate
            staff.Reactivate();
            Assert.True(staff.Active);

            // Verify can update after reactivation
            staff.UpdateInfo("John Doe Jr.", "john.jr@example.com", "+351923456789", 
                           new List<string> { "Safety" }, "10:00-18:00", "Available");
            
            Assert.Equal("John Doe Jr.", staff.ShortName);
            Assert.Equal("Available", staff.Status);
        }

        [Fact]
        public void MechanographicNumber_ShouldBeImmutable()
        {
            // Arrange
            var mechanographicNumber = "EMP018";
            var staff = new OperatingStaff(mechanographicNumber, "Test Name", "test@example.com", 
                                          "+351934567890", new List<string> { "Qual" }, "08:00-16:00");

            // Act
            staff.UpdateInfo("New Name", "new@example.com", "+351945678901", 
                           new List<string> { "New Qual" }, "09:00-17:00", "Unavailable");

            // Assert - MechanographicNumber should not change
            Assert.Equal(mechanographicNumber, staff.MechanographicNumber);
        }

        [Fact]
        public void CreateOperatingStaff_ShouldGenerateUniqueId()
        {
            // Arrange & Act
            var staff1 = new OperatingStaff("EMP019", "Staff 1", "staff1@example.com", 
                                           "+351956789012", new List<string>(), "08:00-16:00");
            var staff2 = new OperatingStaff("EMP020", "Staff 2", "staff2@example.com", 
                                           "+351967890123", new List<string>(), "08:00-16:00");

            // Assert
            Assert.NotEqual(staff1.Id, staff2.Id);
        }
    }
}
