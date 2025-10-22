using DDDSample1.Domain.Shared;
using DDDSample1.Domain.ShippingAgentRepresentative;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselVisitNotificationRepository _repo;
        private readonly IPersonInfoRepository _repo_person;
        private readonly ICargoManifestRepository _repo_cargo;
        private readonly IContainerRepository _repo_container;
        private readonly IShippingAgentRepresentativeRepository _repo_representative;

        public VesselVisitNotificationService(
            IUnitOfWork unitOfWork,
            IVesselVisitNotificationRepository repo,
            IPersonInfoRepository repo_person,
            ICargoManifestRepository repo_cargo,
            IContainerRepository repo_container,
            IShippingAgentRepresentativeRepository repo_representative)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _repo_person = repo_person;
            _repo_cargo = repo_cargo;
            _repo_container = repo_container;
            _repo_representative = repo_representative;
        }

        public async Task<List<VesselVisitNotificationDto>> GetAllAsync()
        {
            var list = await _repo.GetAllWithIncludesAsync();
            return list.Select(vvn => ToDTO(vvn)).ToList();
        }

        public async Task<VesselVisitNotificationDto> GetByIdAsync(VesselVisitNotificationID id)
        {
            var vvn = await _repo.GetByIdAsync(id);
            if (vvn == null) return null;
            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> AddAsync(CreatingVesselVisitNotificationDTO dto)
        {
            if (dto == null) 
                throw new BusinessRuleValidationException("DTO cannot be null.");

            if (string.IsNullOrWhiteSpace(dto.ShippingAgentRepresentativeId))
                throw new BusinessRuleValidationException("Shipping Agent Representative ID is required.");

            var representative = await _repo_representative.GetByIdAsync(
                new ShippingAgentRepresentativeId(dto.ShippingAgentRepresentativeId));
        
            if (representative == null)
                throw new BusinessRuleValidationException(
                    $"Representative with ID '{dto.ShippingAgentRepresentativeId}' not found.");

            // Crew members
            if (dto.CrewDto == null)
                throw new BusinessRuleValidationException("CrewDto list is null!");

            var crewMembers = new List<PersonInfo>();
            foreach (var crewDto in dto.CrewDto)
            {
                var person = await _repo_person.GetByIdAsync(new PersonInfoId(crewDto.CitizenId));
                if (person == null)
                {
                    person = new PersonInfo(crewDto.Name, crewDto.CitizenId, crewDto.Nationality);
                    await _repo_person.AddAsync(person);
                } else if (person.Avaiable == false)
                {
                    throw new BusinessRuleValidationException(
                        $"Crew member with ID '{crewDto}' is already registered in a Vessel Visit Notification.");
                }
                crewMembers.Add(person);
            }
        
            // Captain
            if (string.IsNullOrWhiteSpace(dto.CaptainId))
                throw new BusinessRuleValidationException("CaptainId is null or empty.");

            var captain = crewMembers.FirstOrDefault(c => c.Id.AsString() == dto.CaptainId);
            if (captain == null)
            {
                captain = await _repo_person.GetByIdAsync(new PersonInfoId(dto.CaptainId));
                if (captain == null)
                    throw new BusinessRuleValidationException($"Captain with ID '{dto.CaptainId}' not found.");
            }

            // Security members
            if (dto.DangerousCargo && (dto.SecurityMembersIds == null || dto.SecurityMembersIds.Count == 0))
                throw new BusinessRuleValidationException("Dangerous cargo requires a security team.");

            foreach (var memberId in dto.SecurityMembersIds)
            {
                var security = crewMembers.FirstOrDefault(c => c.Id.AsString() == memberId);
                if (security == null)
                {
                    throw new BusinessRuleValidationException($"Security member with ID '{memberId}' not found.");
                }
            }
            

            // Cargo manifests
            if (dto.ContainersInfo == null)
                throw new BusinessRuleValidationException("ContainersInfo list is null.");
        
            var vvn = new VesselVisitNotification(
                dto.ETA,
                dto.ETD,
                dto.CaptainId,
                dto.SecurityMembersIds,
                dto.DangerousCargo,
                dto.SpecialInstructions,
                crewMembers,
                representative
            );

            foreach (var cmDto in dto.ContainersInfo)
            {
                if (cmDto == null) 
                    throw new BusinessRuleValidationException("CargoManifest DTO is null.");

                if (cmDto.Containers == null)
                    throw new BusinessRuleValidationException($"Containers list in CargoManifest is null.");

                var containers = new List<Container>();
                foreach (var cDto in cmDto.Containers)
                {
                    if (cDto == null)
                        throw new BusinessRuleValidationException("Container DTO is null.");

                    var container = await _repo_container.GetByIdAsync(new ContainerId(cDto.ContainerId));
                    if (container == null)
                    {
                        container = new Container(
                            cDto.ContainerId,
                            cDto.CargoType,
                            cDto.Contents,
                            cDto.Bay,
                            cDto.Row,
                            cDto.Tier
                        );
                        await _repo_container.AddAsync(container);
                    }
                    containers.Add(container);
                }
            
                var cargoManifest = new CargoManifest(cmDto.Type, containers, vvn);
                vvn.AddCargoManifest(cargoManifest);
                await _repo_cargo.AddAsync(cargoManifest);
            }

            await _repo.AddAsync(vvn);
            await _unitOfWork.CommitAsync();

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

        private VesselVisitNotificationDto ToDTO(VesselVisitNotification vvn)
        {
            return new VesselVisitNotificationDto
            {
                Id = vvn.Id.AsString(),
                ETA = vvn.ETA,
                ETD = vvn.ETD,
                CaptainId = vvn.Captain,
                
                // Aqui transforma os objetos de segurança em lista de IDs
                SecurityMembersIds = vvn.SecurityMembers.Select(s => s).ToList(),

                // Lista de crew completa
                CrewDto = vvn.CrewMembers.Select(c => new PersonInfoDto
                {
                    Name = c.Name,
                    CitizenId = c.Id.AsString(),
                    Nationality = c.Nationality,
                    Avaiable = c.Avaiable
                }).ToList(),

                ContainersInfo = vvn.CargoManifests.Select(cm => new CargoManifestDto
                {
                    Type = cm.Type,
                    Containers = cm.Containers.Select(c => new ContainerDto
                    {
                        ContainerId = c.Id.AsString(),
                        CargoType = c.CargoType,
                        Contents = c.Contents,
                        Bay = c.Bay,
                        Row = c.Row,
                        Tier = c.Tier
                    }).ToList(),
                    TotalContainers = cm.TotalContainers
                }).ToList(),

                ShippingAgentRepresentativeId = vvn.Representative.Id.AsString(),
                DangerousCargo = vvn.DangerousCargo,
                SpecialInstructions = vvn.SpecialInstructions,
                Status = vvn.Status
            };
        }


    }
}
