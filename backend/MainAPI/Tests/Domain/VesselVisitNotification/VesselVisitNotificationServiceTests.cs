using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using Moq;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.ShippingAgentRepresentative;

namespace DDDNetCore.Tests.Application.VesselVisitNotifications
{
    public class VesselVisitNotificationServiceExtendedTests
    {
        private readonly Mock<IVesselVisitNotificationRepository> _mockRepo;
        private readonly Mock<IPersonInfoRepository> _mockPersonRepo;
        private readonly Mock<IShippingAgentRepresentativeRepository> _mockRepRepo;
        private readonly Mock<IVesselRepository> _mockVesselRepo;
        private readonly Mock<IVesselTypeRepository> _mockVesselTypeRepo;
        private readonly Mock<ICargoManifestRepository> _mockCargoRepo;
        private readonly Mock<IContainerRepository> _mockContainerRepo;
        private readonly Mock<IDockRepository> _mockDockRepo;
        private readonly Mock<IUnitOfWork> _mockUow;
        private readonly VesselVisitNotificationService _service;
        private readonly ShippingAgentRepresentative _representative;
        private readonly VesselType _vesselType;
        private readonly Vessel _vessel;

        public VesselVisitNotificationServiceExtendedTests()
        {
            _mockRepo = new Mock<IVesselVisitNotificationRepository>();
            _mockPersonRepo = new Mock<IPersonInfoRepository>();
            _mockRepRepo = new Mock<IShippingAgentRepresentativeRepository>();
            _mockVesselRepo = new Mock<IVesselRepository>();
            _mockVesselTypeRepo = new Mock<IVesselTypeRepository>();
            _mockCargoRepo = new Mock<ICargoManifestRepository>();
            _mockContainerRepo = new Mock<IContainerRepository>();
            _mockDockRepo = new Mock<IDockRepository>();
            _mockUow = new Mock<IUnitOfWork>();

            _service = new VesselVisitNotificationService(
                _mockUow.Object,
                _mockRepo.Object,
                _mockPersonRepo.Object,
                _mockCargoRepo.Object,
                _mockContainerRepo.Object,
                _mockRepRepo.Object,
                _mockDockRepo.Object,
                _mockVesselRepo.Object,
                _mockVesselTypeRepo.Object
            );

            _representative = new ShippingAgentRepresentative("PT12345678", "Tony", "PT", "agent@com", 912345678);
            _vesselType = new VesselType("Forte", "Container", 10000, 2000, 10, 12);
            _vessel = new Vessel("1234567", "Evergreen", _vesselType, "MSC");
        }

        private CreatingVesselVisitNotificationDTO CreateValidDTO(bool dangerousCargo = false, List<string> security = null)
        {
            return new CreatingVesselVisitNotificationDTO
            {
                ETA = "2025-10-25T10:00Z",
                ETD = "2025-10-28T10:00Z",
                CaptainId = "PT12345678",
                DangerousCargo = dangerousCargo,
                SecurityMembersIds = security ?? new List<string>(),
                SpecialInstructions = "Handle with care",
                CrewDto = new List<PersonInfoDto>
                {
                    new PersonInfoDto { Name = "John Doe", CitizenId = "PT12345678", Nationality = "PT", Avaiable = true },
                    new PersonInfoDto { Name = "Maria Silva", CitizenId = "PT87654321", Nationality = "BR", Avaiable = true }
                },
                VesselsDto = new List<VesselDto>
                {
                    new VesselDto
                    {
                        Id = _vessel.Id.AsString(),
                        IMO = "1234567",
                        Name = "Evergreen",
                        VesselTypeId = _vesselType.Id.AsString(),
                        OperatorName = "MSC"
                    }
                },
                ShippingAgentRepresentativeId = _representative.Id.AsString(),
                ContainersInfo = new List<CargoManifestDto>
                {
                    new CargoManifestDto
                    {
                        Type = ManifestType.Loading,
                        Containers = new List<ContainerDto>
                        {
                            new ContainerDto
                            {
                                ContainerId = "MSCU1234567",
                                CargoType = CargoType.General,
                                Contents = "Steel Parts",
                                Bay = 1,
                                Row = 1,
                                Tier = 1
                            }
                        }
                    }
                }
            };
        }

        [Fact]
        public async Task AddAsync_ShouldThrow_WhenDangerousCargoWithoutSecurity()
        {
            var dto = CreateValidDTO(dangerousCargo: true, security: null);

            _mockRepRepo.Setup(r => r.GetByIdAsync(It.IsAny<ShippingAgentRepresentativeId>()))
                        .ReturnsAsync(_representative);

            await Assert.ThrowsAsync<BusinessRuleValidationException>(() => _service.AddAsync(dto));
        }

        [Fact]
        public async Task UpdateETAETDAsync_ShouldChangeDates_WhenStatusInProgress()
        {
            var vvn = new VesselVisitNotification("2025-10-25T10:00Z", "2025-10-28T10:00Z", "PT12345678",
                new List<string>(), false, "instructions",
                new List<PersonInfo>(), _representative, new List<Vessel> { _vessel });

            _mockRepo.Setup(r => r.GetByIdWithIncludesAsync(It.IsAny<VesselVisitNotificationID>()))
                     .ReturnsAsync(vvn);

            var dto = await _service.UpdateETAETDAsync(vvn.Id.AsGuid(), "2025-11-01T10:00Z", "2025-11-05T10:00Z");

            Assert.Equal("2025-11-01T10:00Z", dto.ETA);
            Assert.Equal("2025-11-05T10:00Z", dto.ETD);
        }

        [Fact]
        public async Task ToggleDangerousCargoAsync_ShouldToggleValue()
        {
            var vvn = new VesselVisitNotification("2025-10-25T10:00Z", "2025-10-28T10:00Z", "PT12345678",
                new List<string>(), false, "instructions",
                new List<PersonInfo>(), _representative, new List<Vessel> { _vessel });

            _mockRepo.Setup(r => r.GetByIdWithIncludesAsync(It.IsAny<VesselVisitNotificationID>()))
                     .ReturnsAsync(vvn);

            var dto = await _service.ToggleDangerousCargoAsync(vvn.Id.AsGuid());

            Assert.True(dto.DangerousCargo);
        }

        [Fact]
        public async Task AddCargoManifestAsync_ShouldAddManifest()
        {
            var vvn = new VesselVisitNotification("2025-10-25T10:00Z", "2025-10-28T10:00Z", "PT12345678",
                new List<string>(), false, "instructions",
                new List<PersonInfo>(), _representative, new List<Vessel> { _vessel });

            _mockRepo.Setup(r => r.GetByIdWithIncludesAsync(It.IsAny<VesselVisitNotificationID>()))
                     .ReturnsAsync(vvn);

            var cmDto = new CargoManifestDto
            {
                Type = ManifestType.Unloading,
                Containers = new List<ContainerDto>
                {
                    new ContainerDto
                    {
                        ContainerId = "TGHU7654321",
                        CargoType = CargoType.Reefer,
                        Contents = "Frozen Fish",
                        Bay = 2, Row = 3, Tier = 1
                    }
                }
            };

            var dto = await _service.AddCargoManifestAsync(vvn.Id.AsGuid(), cmDto);

            Assert.Single(dto.ContainersInfo.Where(c => c.Type == ManifestType.Unloading));
        }

        [Fact]
        public async Task GetByStatus_ShouldReturnFilteredVVNs()
        {
            var list = new List<VesselVisitNotification>
            {
                new VesselVisitNotification("2025-10-25T10:00Z","2025-10-28T10:00Z","PT12345678",
                    new List<string>(), false, "instructions",
                    new List<PersonInfo>(), _representative, new List<Vessel> { _vessel }),

                new VesselVisitNotification("2025-10-25T10:00Z","2025-10-28T10:00Z","PT12345678",
                    new List<string>(), false, "instructions",
                    new List<PersonInfo>(), _representative, new List<Vessel> { _vessel })
            };
            
            list[1].Submit();

            _mockRepo.Setup(r => r.GetAllWithIncludesAsync()).ReturnsAsync(list);

            var result = await _service.GetByStatus("in progress");

            Assert.Single(result);
            Assert.All(result, v => Assert.Equal("in progress", v.Status));
        }

        [Fact]
        public async Task GetVesselVisitNotificationsByTimeFrameAsync_ShouldFilterVVNs()
        {
            var list = new List<VesselVisitNotification>
            {
                new VesselVisitNotification("2025-10-20T10:00Z","2025-10-22T10:00Z","PT12345678",
                    new List<string>(), false, "instructions",
                    new List<PersonInfo>(), _representative, new List<Vessel> { _vessel }),

                new VesselVisitNotification("2025-10-25T10:00Z","2025-10-28T10:00Z","PT12345678",
                    new List<string>(), false, "instructions",
                    new List<PersonInfo>(), _representative, new List<Vessel> { _vessel })
            };

            _mockRepo.Setup(r => r.GetAllWithIncludesAsync()).ReturnsAsync(list);

            var result = await _service.GetVesselVisitNotificationsByTimeFrameAsync(
                new DateTime(2025, 10, 24), new DateTime(2025, 10, 26));

            Assert.Single(result);
            Assert.Equal("2025-10-25T10:00Z", result[0].ETA);
        }

        // Factory: Creates a VVN in progress WITH one LOADING manifest already added
        private VesselVisitNotification CreateVVN_WithLoadingManifest()
        {
            var crew = new List<PersonInfo>
        {
            new PersonInfo("John", "PT12345678", "PT") { Avaiable = true },
            new PersonInfo("Maria", "PT87654321", "ES") { Avaiable = true }
    };

            // base VVN
            var vvn = new VesselVisitNotification(
                "2025-10-25T10:00Z",
                "2025-10-28T10:00Z",
                crew.First().Id.AsString(),
                new List<string>(),
                false,
                "initial instructions",
                crew,
                _representative,
                new List<Vessel> { _vessel }
            );

            // cargo to insert in loading manifest
            var containers = new List<Container>
            {
                new Container("MSCU1234567", CargoType.General, "Steel Parts", 1,1,1)
            };

            // create manifest
            var loadingManifest = new CargoManifest(ManifestType.Loading, containers, vvn, 0);

            // add manifest to VVN domain object
            vvn.AddCargoManifest(loadingManifest);

            return vvn;
        }

        // Factory: Creates a VVN in progress with NO cargo manifests and crew available
        private VesselVisitNotification CreateVVN_WithNoManifests()
        {
            var crew = new List<PersonInfo>
            {
                new PersonInfo("John", "PT12345678", "PT") { Avaiable = true },
                new PersonInfo("Maria", "PT87654321", "ES") { Avaiable = true }
            };

            var vvn = new VesselVisitNotification(
                "2025-10-25T10:00Z",
                "2025-10-28T10:00Z",
                crew.First().Id.AsString(),
                new List<string>(),          // no security
                false,                       // no dangerous cargo
                "initial instructions",
                crew,
                _representative,
                new List<Vessel> { _vessel }
            );

            return vvn;
        }


        [Fact]
        public async Task UpdateSpecialInstructionsAsync_ShouldUpdateInstructions_WhenStatusInProgress()
        {
        // ARRANGE
            var vvn = CreateVVN_WithNoManifests();
                _mockRepo.Setup(r => r.GetByIdWithIncludesAsync(It.IsAny<VesselVisitNotificationID>()))
                         .ReturnsAsync(vvn);

            string newInstructions = "Updated safety note";

        // ACT
            var dto = await _service.UpdateSpecialInstructionsAsync(vvn.Id.AsGuid(), newInstructions);

        // ASSERT
             Assert.Equal(newInstructions, dto.SpecialInstructions);
        }


        [Fact]
        public async Task RemoveCargoManifestAsync_ShouldRemoveLoadingManifest_WhenInProgress()
        {
        // ARRANGE
            var vvn = CreateVVN_WithLoadingManifest();
                _mockRepo.Setup(r => r.GetByIdWithIncludesAsync(It.IsAny<VesselVisitNotificationID>()))
                         .ReturnsAsync(vvn);

        // ACT
            var dto = await _service.RemoveCargoManifestAsync(vvn.Id.AsGuid(), "Loading");

        // ASSERT
            Assert.DoesNotContain(dto.ContainersInfo, cm => cm.Type == ManifestType.Loading);
        }


        [Fact]
        public async Task SubmitVesselVisitAsync_ShouldSetStatusToSubmited_WhenCrewAvailable()
        {
            // ARRANGE
            var vvn = CreateVVN_WithNoManifests();
            _mockRepo.Setup(r => r.GetByIdWithIncludesAsync(It.IsAny<VesselVisitNotificationID>()))
                     .ReturnsAsync(vvn);

            // ACT
            var dto = await _service.SubmitVesselVisitAsync(vvn.Id.AsGuid());

            // ASSERT
            Assert.Equal("Submitted", dto.Status);
        }

    }
}
