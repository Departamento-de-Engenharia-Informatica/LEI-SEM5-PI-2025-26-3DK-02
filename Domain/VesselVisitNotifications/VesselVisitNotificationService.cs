using System.Threading.Tasks;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselVisitNotificationRepository _repo;

        public VesselVisitNotificationService(IUnitOfWork unitOfWork, IVesselVisitNotificationRepository repo)
        {
            this._unitOfWork = unitOfWork;
            this._repo = repo;
        }

        public async Task<List<VesselVisitNotificationDto>> GetAllAsync()
        {
            var list = await this._repo.GetAllAsync();
            return list.ConvertAll(vvn => ToDTO(vvn));
        }

       public async Task<VesselVisitNotificationDto> AddAsync(CreatingVesselVisitNotificationDTO dto)
        {
            var cargoManifests = new List<CargoManifest>();
            foreach (var manifestDto in dto.ContainersInfo)
            {
                var containers = new List<Container>();
                foreach (var c in manifestDto.Containers)
                {
                    containers.Add(new Container(
                        c.ContainerId,
                        c.CargoType,
                        c.Contents,
                        c.Bay,
                        c.Row,
                        c.Tier
                    ));
                }

                cargoManifests.Add(new CargoManifest(manifestDto.Type, containers));
            }

            // Map CrewInfo e SecurityMembers
            var captainDto = dto.CrewInfo.Captain;
            var crewInfo = new CrewInfo(
                new PersonInfo(captainDto.Name, captainDto.CitizenId, captainDto.Nationality),
                dto.CrewInfo.CrewCount
            );

            foreach (var sec in dto.CrewInfo.SecurityMembers)
            {
                crewInfo.AddSecurityMember(new PersonInfo(sec.Name, sec.CitizenId, sec.Nationality));
            }

            var vesselVisitNotification = new VesselVisitNotification(
                dto.ETA,
                dto.ETD,
                crewInfo,
                dto.DangerousCargo,
                dto.SpecialInstructions
            );

            await _repo.AddAsync(vesselVisitNotification);
            await _unitOfWork.CommitAsync();

            return ToDTO(vesselVisitNotification);
        }


        public async Task<VesselVisitNotificationDto> GetByIdAsync(VesselVisitNotificationID id)
        {
            var vvn = await _repo.GetByIdAsync(id);
            if (vvn == null) return null;
            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> DeleteAsync(VesselVisitNotificationID id)
        {
            var vvn = await _repo.GetByIdAsync(id);
            if (vvn == null) return null;

            _repo.Remove(vvn);
            await _unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> addCargoManifest(VesselVisitNotificationID id, CargoManifestDto dto)
        {
            var vvn = await _repo.GetByIdAsync(id);
            if (vvn == null) return null;

            var containers = new List<Container>();
            foreach (var c in dto.Containers)
            {
                containers.Add(new Container(
                    c.ContainerId,
                    c.CargoType,
                    c.Contents,
                    c.Bay,
                    c.Row,
                    c.Tier
                ));
            }

            var manifest = new CargoManifest(dto.Type, containers);

            vvn.AddCargoManifest(manifest);

            await _unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }
       
        private VesselVisitNotificationDto ToDTO(VesselVisitNotification vvn)
        {
            var cargoManifestsDto = new List<CargoManifestDto>();
            foreach (var manifest in vvn.CargoManifests)
            {
                var containersDto = new List<ContainerDto>();
                foreach (var container in manifest.Containers)
                {
                    containersDto.Add(new ContainerDto
                    {
                        ContainerId = container.ContainerId,
                        CargoType = container.CargoType,
                        Contents = container.Contents,
                        Bay = container.Bay,
                        Row = container.Row,
                        Tier = container.Tier
                    });
                }

                cargoManifestsDto.Add(new CargoManifestDto
                {
                    Type = manifest.Type,
                    Containers = containersDto,
                    TotalContainers = manifest.TotalContainers
                });
            }

            CrewInfoDto crewDto = null;
            if (vvn.CrewInfo != null)
            {
                var securityDto = new List<PersonInfoDto>();
                foreach (var sec in vvn.CrewInfo.SecurityMembers)
                {
                    securityDto.Add(new PersonInfoDto
                    {
                        Name = sec.Name,
                        CitizenId = sec.CitizenId,
                        Nationality = sec.Nationality
                    });
                }

                crewDto = new CrewInfoDto
                {
                    Captain = new PersonInfoDto
                    {
                        Name = vvn.CrewInfo.Captain.Name,
                        CitizenId = vvn.CrewInfo.Captain.CitizenId,
                        Nationality = vvn.CrewInfo.Captain.Nationality
                    },
                    CrewCount = vvn.CrewInfo.CrewCount,
                    SecurityMembers = securityDto
                };
            }

            return new VesselVisitNotificationDto
            {
                Id = vvn.Id.AsGuid(),
                ETA = vvn.ETA,
                ETD = vvn.ETD,
                ContainersInfo = cargoManifestsDto,
                CrewInfo = crewDto,
                Status = vvn.Status,
                DangerousCargo = vvn.DangerousCargo,
                SpecialInstructions = vvn.SpecialInstructions
            };
        }
    }
}
