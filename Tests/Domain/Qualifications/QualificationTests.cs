using System;
using Xunit;
using DDDSample1.Domain.Qualifications;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Tests.Domain.Qualifications
{
    public class QualificationTests
    {
        [Fact]
        public void CreateQualification_SetsPropertiesCorrectly()
        {
            // Arrange
            var name = "Test Qualification";

            // Act
            var qualification = new Qualification(name);

            // Assert
            Assert.Equal(name, qualification.Name);
            Assert.True(qualification.Active);
            Assert.NotEqual(Guid.Empty, new Guid(qualification.Id.Value));
        }

        [Fact]
        public void UpdateQualification_ChangesName()
        {
            // Arrange
            var qualification = new Qualification("Old Name");
            var newName = "New Name";

            // Act
            qualification.Update(newName);

            // Assert
            Assert.Equal(newName, qualification.Name);
        }

        [Fact]
        public void MarkAsInactive_SetsActiveToFalse()
        {
            // Arrange
            var qualification = new Qualification("Some Name");

            // Act
            qualification.MarkAsInactive();

            // Assert
            Assert.False(qualification.Active);
        }

        [Fact]
        public void UpdateQualification_WhenInactive_ThrowsBusinessRuleValidationException()
        {
            // Arrange
            var qualification = new Qualification("Old Name");
            qualification.MarkAsInactive();

            // Act & Assert
            var ex = Assert.Throws<BusinessRuleValidationException>(() => qualification.Update("New Name"));
            Assert.Equal("Inactive qualification cannot be updated.", ex.Message);
        }
    }
}
