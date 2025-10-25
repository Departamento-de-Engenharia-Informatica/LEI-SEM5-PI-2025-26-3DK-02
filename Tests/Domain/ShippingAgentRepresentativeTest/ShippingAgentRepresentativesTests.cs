using System;
using Xunit;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Tests.Domain
{
    public class ShippingAgentRepresentativeTests
    {


        [Fact]
        public void CreateRepresentative_WithoutAgent_Success()
        {
            // Act
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "Jane Smith",
                "UK",
                "jane@example.com",
                987654321,
                null  // No agent
            );

            // Assert
            Assert.NotNull(representative);
            Assert.True(representative.Active);
            Assert.Null(representative.ShippingAgentId);
        }

        [Fact]
        public void CreateRepresentative_NullName_ThrowsException()
        {
            

            // Act & Assert
            Assert.Throws<ArgumentNullException>(() =>
                new ShippingAgentRepresentative(
                    "123456789",
                    null,  // Invalid name
                    "USA",
                    "john@example.com",
                    123456789,
                    null
                ));
        }

        [Fact]
        public void CreateRepresentative_InvalidPhoneNumber_ThrowsException()
        {
            

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                new ShippingAgentRepresentative(
                    "123456789",
                    "John Doe",
                    "USA",
                    "john@example.com",
                    -1,  // Invalid phone
                    null
                ));
        }

        [Fact]
        public void ChangeEmail_Valid_UpdatesEmail()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act
            representative.ChangeEmail("john.new@example.com");

            // Assert
            Assert.Equal("john.new@example.com", representative.Email);
        }

        [Fact]
        public void ChangeEmail_EmptyEmail_ThrowsException()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeEmail("")
            );
        }

        [Fact]
        public void ChangeEmail_WhenInactive_ThrowsException()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );
            representative.MarkAsInative();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeEmail("new@example.com")
            );
        }

        [Fact]
        public void ChangePhoneNumber_Valid_UpdatesPhone()
        {
           
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act
            representative.ChangePhoneNumber(987654321);

            // Assert
            Assert.Equal(987654321, representative.PhoneNumber);
        }

        [Fact]
        public void ChangePhoneNumber_InvalidNumber_ThrowsException()
        {
        
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangePhoneNumber(0)
            );
        }

        [Fact]
        public void ChangeName_Valid_UpdatesName()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act
            representative.ChangeName("John Smith");

            // Assert
            Assert.Equal("John Smith", representative.Name);
        }

        [Fact]
        public void ChangeName_EmptyName_ThrowsException()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeName("")
            );
        }

        [Fact]
        public void ChangeCitizenId_Valid_UpdatesCitizenId()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act
            representative.ChangeCitizenId("987654321");

            // Assert
            Assert.Equal("987654321", representative.CitizenId);
        }

        [Fact]
        public void ChangeNationality_Valid_UpdatesNationality()
        {
           
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act
            representative.ChangeNationality("Canada");

            // Assert
            Assert.Equal("Canada", representative.Nationality);
        }

        [Fact]
        public void MarkAsInative_TogglesActiveState()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );

            // Act
            representative.MarkAsInative();

            // Assert
            Assert.False(representative.Active);
        }

        [Fact]
        public void MarkAsActive_ReactivatesRepresentative()
        {
            
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );
            representative.MarkAsInative();

            // Act
            representative.MarkAsActive();

            // Assert
            Assert.True(representative.Active);
        }

        [Fact]
        public void MultipleChanges_WhenInactive_AllThrowException()
        {
           
            var representative = new ShippingAgentRepresentative(
                "123456789",
                "John Doe",
                "USA",
                "john@example.com",
                123456789,
                null
            );
            representative.MarkAsInative();

            // Act & Assert
            Assert.Throws<BusinessRuleValidationException>(() => representative.ChangeName("New Name"));
            Assert.Throws<BusinessRuleValidationException>(() => representative.ChangeEmail("new@email.com"));
            Assert.Throws<BusinessRuleValidationException>(() => representative.ChangePhoneNumber(111111111));
            Assert.Throws<BusinessRuleValidationException>(() => representative.ChangeCitizenId("999999999"));
            Assert.Throws<BusinessRuleValidationException>(() => representative.ChangeNationality("Germany"));
        }
    }
}