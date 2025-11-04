/*using System;
using Xunit;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.ShippingAgentRepresentativeTests
{
    public class ShippingAgentRepresentativeTests
    {
        [Fact]
        public void CreateShippingAgentRepresentative_ShouldSucceed()
        {
            var representative = new ShippingAgentRepresentative(
                citizenId: "12345",
                name: "John Doe",
                nationality: "Portuguese",
                email: "john.doe@example.com",
                phoneNumber: 912345678
            );

            Assert.NotNull(representative);
            Assert.Equal("12345", representative.CitizenId);
            Assert.Equal("John Doe", representative.Name);
            Assert.Equal("Portuguese", representative.Nationality);
            Assert.Equal("john.doe@example.com", representative.Email);
            Assert.Equal(912345678, representative.PhoneNumber);
            Assert.True(representative.Active);
        }

        [Fact]
        public void ChangeEmail_ShouldUpdateEmail()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.ChangeEmail("new.email@example.com");

            Assert.Equal("new.email@example.com", representative.Email);
        }

        [Fact]
        public void ChangeEmail_WhenEmpty_ShouldThrowException()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeEmail("")
            );
        }

        [Fact]
        public void ChangeEmail_WhenInactive_ShouldThrowException()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.MarkAsInative();

            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeEmail("new.email@example.com")
            );
        }

        [Fact]
        public void ChangePhoneNumber_ShouldUpdatePhoneNumber()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.ChangePhoneNumber(987654321);

            Assert.Equal(987654321, representative.PhoneNumber);
        }

        [Fact]
        public void ChangePhoneNumber_WhenInvalid_ShouldThrowException()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangePhoneNumber(0)
            );
        }

        [Fact]
        public void ChangeName_ShouldUpdateName()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.ChangeName("Jane Smith");

            Assert.Equal("Jane Smith", representative.Name);
        }

        [Fact]
        public void ChangeName_WhenEmpty_ShouldThrowException()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeName("")
            );
        }

        [Fact]
        public void ChangeCitizenId_ShouldUpdateCitizenId()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.ChangeCitizenId("67890");

            Assert.Equal("67890", representative.CitizenId);
        }

        [Fact]
        public void ChangeCitizenId_WhenEmpty_ShouldThrowException()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeCitizenId("")
            );
        }

        [Fact]
        public void ChangeNationality_ShouldUpdateNationality()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.ChangeNationality("Spanish");

            Assert.Equal("Spanish", representative.Nationality);
        }

        [Fact]
        public void ChangeNationality_WhenEmpty_ShouldThrowException()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            Assert.Throws<BusinessRuleValidationException>(() =>
                representative.ChangeNationality("")
            );
        }

        [Fact]
        public void MarkAsInactiveAndActive_ShouldToggleActiveStatus()
        {
            var representative = new ShippingAgentRepresentative(
                "12345", "John Doe", "Portuguese", "john.doe@example.com", 912345678
            );

            representative.MarkAsInative();
            Assert.False(representative.Active);

            representative.MarkAsActive();
            Assert.True(representative.Active);
        }
    }
}
*/