using System;
using System.Collections.Generic;
using Xunit;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.ShippingAgentRepresentative;

namespace DDDNetCore.Tests.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationTests
    {
        private static VesselVisitNotification CreateValidVVN(bool dangerousCargo = false)
        {
            var crew = new List<PersonInfo>
            {
                new PersonInfo("John Doe", "PT12345678", "PT"),
                new PersonInfo("Maria Silva", "PT87654321", "BR")
            };


            var vesselType = new VesselType("Container", "Large capacity cargo vessel", 2000, 10, 12, 8);
            var vessels = new List<Vessel>
            {
                new Vessel("1234567", "Evergreen", vesselType, "MSC")
            };

            var security = dangerousCargo ? new List<string> { "Security Team A" } : new List<string>();

            var rep = new ShippingAgentRepresentative(
                citizenId: "CID123",
                name: "Agent Smith",
                nationality: "PT",
                email: "agent@shipping.com",
                phoneNumber: 912345678
            );

            return new VesselVisitNotification(
                ETA: "2025-10-25T10:00Z",
                ETD: "2025-10-28T10:00Z",
                captain: "PT12345678",
                securityMembers: security,
                dangerousCargo: dangerousCargo,
                specialInstructions: "Handle with care",
                crew: crew,
                representative: rep,
                vesselsUsed: vessels
            );
        }
        private static CargoManifest CreateCargoManifest(ManifestType type, VesselVisitNotification vvn)
        {
            var containers = new List<Container>
            {
                new Container("MSCU1234567", CargoType.General, "Steel Parts", 1, 2, 3),
                new Container("TGHU7654321", CargoType.Reefer, "Frozen Fish", 2, 4, 5)
            };

            return new CargoManifest(type, containers, vvn, 0);
        }

        // === TESTS ===

        [Fact]
        public void Constructor_ShouldInitialize_WithInProgressStatus()
        {
            var vvn = CreateValidVVN();

            Assert.Equal("in progress", vvn.Status);
            Assert.Equal("PT12345678", vvn.Captain);
            Assert.NotEmpty(vvn.CrewMembers);
        }

        [Fact]
        public void Constructor_ShouldThrow_WhenDangerousCargoWithoutSecurityTeam()
        {
            var crew = new List<PersonInfo>
            {
                new PersonInfo("John Doe", "PT12345890", "PT")
            };

            var rep = new ShippingAgentRepresentative("CID123", "Agent Smith", "PT", "agent@shipping.com", 912345678);
            var vesselType = new VesselType("Container", "Cargo Vessel", 1500, 8, 10, 6);
            var vessels = new List<Vessel> { new Vessel("9074729", "Evergreen", vesselType, "MSC") };

            Assert.Throws<BusinessRuleValidationException>(() => new VesselVisitNotification(
                "2025-10-25T10:00Z",
                "2025-10-28T10:00Z",
                "Captain Nemo",
                new List<string>(),
                true,
                "Special instructions",
                crew,
                rep,
                vessels
            ));
        }

        [Fact]
        public void AddCargoManifest_ShouldAdd_WhenValid()
        {
            var vvn = CreateValidVVN();
            var manifest = CreateCargoManifest(ManifestType.Loading, vvn);

            vvn.AddCargoManifest(manifest);

            Assert.Single(vvn.CargoManifests);
        }

        [Fact]
        public void AddCargoManifest_ShouldThrow_WhenDuplicateType()
        {
            var vvn = CreateValidVVN();
            var m1 = CreateCargoManifest(ManifestType.Loading, vvn);
            var m2 = CreateCargoManifest(ManifestType.Loading, vvn);

            vvn.AddCargoManifest(m1);

            Assert.Throws<BusinessRuleValidationException>(() => vvn.AddCargoManifest(m2));
        }

        [Fact]
        public void AddCargoManifest_ShouldThrow_WhenExceedingLimit()
        {
            var vvn = CreateValidVVN();
            var m1 = CreateCargoManifest(ManifestType.Loading, vvn);
            var m2 = CreateCargoManifest(ManifestType.Unloading, vvn);

            vvn.AddCargoManifest(m1);
            vvn.AddCargoManifest(m2);

            var m3 = CreateCargoManifest(ManifestType.Loading, vvn);

            Assert.Throws<BusinessRuleValidationException>(() => vvn.AddCargoManifest(m3));
        }

        [Fact]
        public void Submit_ShouldChangeStatusToSubmitted_AndSetCrewUnavailable()
        {
            var vvn = CreateValidVVN();

            vvn.Submit();

            Assert.Equal("Submitted", vvn.Status);
            Assert.All(vvn.CrewMembers, c => Assert.False(c.Avaiable));
        }

        [Fact]
        public void InProgressAgain_ShouldRevertStatus_AndSetCrewAvailable()
        {
            var vvn = CreateValidVVN();
            vvn.Submit();

            vvn.InProgressAgain();

            Assert.Equal("in progress", vvn.Status);
            Assert.All(vvn.CrewMembers, c => Assert.True(c.Avaiable));
        }

        [Fact]
        public void Approve_ShouldChangeStatusToApproved_AndAddDecisionLog()
        {
            var vvn = CreateValidVVN();
            vvn.Submit();

            var log = vvn.Approve("officer-1", "Dock A");

            Assert.Equal("Approved", vvn.Status);
            Assert.Single(vvn.DecisionLogs);
            Assert.Equal("Approved", log.Decision);
            Assert.Equal("Dock A", log.Reason);
        }

        [Fact]
        public void Approve_ShouldThrow_WhenNotSubmitted()
        {
            var vvn = CreateValidVVN();

            Assert.Throws<BusinessRuleValidationException>(() => vvn.Approve("officer-1", "Dock A"));
        }

        [Fact]
        public void Reject_ShouldChangeStatusToRejected_AndAddLog()
        {
            var vvn = CreateValidVVN();
            vvn.Submit();

            var log = vvn.Reject("officer-2", "Incomplete documentation");

            Assert.Equal("Rejected", vvn.Status);
            Assert.Single(vvn.DecisionLogs);
            Assert.Equal("Rejected", log.Decision);
            Assert.Equal("Incomplete documentation", log.Reason);
        }

        [Fact]
        public void Reject_ShouldThrow_WhenReasonMissing()
        {
            var vvn = CreateValidVVN();
            vvn.Submit();

            Assert.Throws<BusinessRuleValidationException>(() => vvn.Reject("officer-2", ""));
        }
    }
}
