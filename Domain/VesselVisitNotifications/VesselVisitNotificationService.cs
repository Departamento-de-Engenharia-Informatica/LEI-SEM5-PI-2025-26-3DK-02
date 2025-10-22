using DDDSample1.Domain.Shared;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.ShippingAgentRepresentative;
using System.Linq;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class VesselVisitNotificationService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IVesselVisitNotificationRepository _repo;
        private readonly IPersonInfoRepository _repo_person;
        private readonly ICrewInfoRepository _repo_crew;
        private readonly ICargoManifestRepository _repo_cargo;
        private readonly IContainerRepository _repo_container;
        private readonly IShippingAgentRepresentativeRepository _repo_representative;

        public VesselVisitNotificationService(IUnitOfWork unitOfWork,
            IVesselVisitNotificationRepository repo,
            IPersonInfoRepository repo_person,
            ICrewInfoRepository repo_crew,
            ICargoManifestRepository repo_cargo,
            IContainerRepository repo_container,
            IShippingAgentRepresentativeRepository repo_representative)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _repo_person = repo_person;
            _repo_crew = repo_crew;
            _repo_cargo = repo_cargo;
            _repo_container = repo_container;
            _repo_representative = repo_representative;
        }

        public async Task<List<VesselVisitNotificationDto>> GetAllAsync()
        {
            var list = await _repo.GetAllWithIncludesAsync();
            return list.ConvertAll(vvn => ToDTO(vvn));
        }

        public async Task<VesselVisitNotificationDto> GetByIdAsync(VesselVisitNotificationID id)
        {
            var vvn = await _repo.GetByIdAsync(id);
            if (vvn == null) return null;
            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> AddAsync(CreatingVesselVisitNotificationDTO dto)
        {
            // Buscar representante (vem do DTO)
            if (string.IsNullOrWhiteSpace(dto.ShippingAgentRepresentativeId))
                throw new BusinessRuleValidationException("Shipping Agent Representative ID is required.");

            var representative = await _repo_representative.GetByIdAsync(new ShippingAgentRepresentativeId(dto.ShippingAgentRepresentativeId));
            if (representative == null)
                throw new BusinessRuleValidationException($"Shipping Agent Representative with ID '{dto.ShippingAgentRepresentativeId}' not found.");

            // Criar ou buscar capitão
            var captainId = dto.CrewInfo.Captain;
            PersonInfoDto captainPerson = dto.CrewInfo.ListPerson
                .FirstOrDefault(p => p.CitizenId == captainId);
            PersonInfo captain = null;
            if (captainId != null)
            {
                captain = await _repo_person.GetByIdAsync(new PersonInfoId(captainId));
                if (captain == null)
                {
                    captain = new PersonInfo(captainPerson.Name, captainPerson.CitizenId, captainPerson.Nationality);
                    await _repo_person.AddAsync(captain);
                }
            }

            var crewInfo = new CrewInfo(captain, dto.CrewInfo.CrewCount);

            // Adicionar membros de segurança
            if (dto.CrewInfo.Security != null)
            {
                for (int i = 0; i < dto.CrewInfo.Security.Count; i++)
                {
                    var memberId = dto.CrewInfo.Security[i];
                    var member = await _repo_person.GetByIdAsync(new PersonInfoId(memberId));
                    if (member == null)
                    {
                        var memberDto = dto.CrewInfo.ListPerson.Find(p => p.CitizenId == memberId);
                        member = new PersonInfo(memberDto.Name, memberDto.CitizenId, memberDto.Nationality);
                        await _repo_person.AddAsync(member);
                    }
                    crewInfo.AddSecurityMember(member);
                }
            } else if (dto.DangerousCargo == true)
            {
                throw new BusinessRuleValidationException("With Dangerous cargo is necessay a security team.");                
            }

            var vvn = new VesselVisitNotification(
                dto.ETA,
                dto.ETD,
                crewInfo,
                dto.DangerousCargo,
                dto.SpecialInstructions,
                representative.Id
            );

            // Criar CargoManifests
            if (dto.ContainersInfo != null)
            {
                foreach (var cmDto in dto.ContainersInfo)
                {
                    var containers = new List<Container>();
                    if (cmDto.Containers != null)
                    {
                        foreach (var cDto in cmDto.Containers)
                        {
                            var container = await _repo_container.GetByIdAsync(new ContainerId(cDto.ContainerId));
                            if (container == null)
                            {
                                container = new Container(cDto.ContainerId, cDto.CargoType, cDto.Contents, cDto.Bay, cDto.Row, cDto.Tier);
                                await _repo_container.AddAsync(container);
                            }
                            containers.Add(container);
                        }
                    }

                    var cargoManifest = new CargoManifest(cmDto.Type, containers, vvn);
                    vvn.AddCargoManifest(cargoManifest);
                    await _repo_cargo.AddAsync(cargoManifest);
                }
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

        public async Task<VesselVisitNotificationDto> AddCargoManifest(VesselVisitNotificationID id, CargoManifestDto dto)
        {
            var vvn = await _repo.GetByIdAsync(id);
            if (vvn == null)
                throw new BusinessRuleValidationException("Vessel Visit Notification not found.");

            var containers = new List<Container>();
            if (dto.Containers != null)
            {
                foreach (var cDto in dto.Containers)
                {
                    var container = await _repo_container.GetByIdAsync(new ContainerId(cDto.ContainerId));
                    if (container == null)
                    {
                        container = new Container(cDto.ContainerId, cDto.CargoType, cDto.Contents, cDto.Bay, cDto.Row, cDto.Tier);
                        await _repo_container.AddAsync(container);
                    }
                    containers.Add(container);
                }
            }

            var cargoManifest = new CargoManifest(dto.Type, containers, vvn);
            vvn.AddCargoManifest(cargoManifest);

            await _repo_cargo.AddAsync(cargoManifest);
            await _unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> UpdateAsync(
    VesselVisitNotificationID id, 
    UpdateVesselVisitNotificationDto dto)
{
    var vvn = await _repo.GetByIdAsync(id);
    
    if (vvn == null)
        throw new BusinessRuleValidationException($"Notification with id {id.AsGuid()} not found.");

    
    CrewInfo crewInfo = null;
    if (dto.CrewInfo != null)
    {
        
        var captainId = dto.CrewInfo.Captain;
        
        
        PersonInfoDto captainDto = dto.CrewInfo.ListPerson?
            .FirstOrDefault(p => p.CitizenId == captainId);
        
        PersonInfo captain = null;
        if (captainId != null)
        {
            
            captain = await _repo_person.GetByIdAsync(new PersonInfoId(captainId));
            
            
            if (captain == null && captainDto != null)
            {
                captain = new PersonInfo(
                    captainDto.Name, 
                    captainDto.CitizenId, 
                    captainDto.Nationality
                );
                await _repo_person.AddAsync(captain);
            }
        }

        
        crewInfo = new CrewInfo(captain, dto.CrewInfo.CrewCount);

        
        if (dto.CrewInfo.Security != null)
        {
            foreach (var memberId in dto.CrewInfo.Security)
            {
                var member = await _repo_person.GetByIdAsync(new PersonInfoId(memberId));
                
                if (member == null)
                {
                    var memberDto = dto.CrewInfo.ListPerson?
                        .FirstOrDefault(p => p.CitizenId == memberId);
                    
                    if (memberDto != null)
                    {
                        member = new PersonInfo(
                            memberDto.Name, 
                            memberDto.CitizenId, 
                            memberDto.Nationality
                        );
                        await _repo_person.AddAsync(member);
                    }
                }
                
                if (member != null)
                {
                    crewInfo.AddSecurityMember(member);
                }
            }
        }
    }

    
    vvn.Update(
        dto.ETA,
        dto.ETD,
        crewInfo,
        dto.DangerousCargo,
        dto.SpecialInstructions
    );

    
    if (dto.ShouldSubmit)
    {
        vvn.SubmitForApproval();
    }

    await _unitOfWork.CommitAsync();

    return ToDTO(vvn);
}

        private VesselVisitNotificationDto ToDTO(VesselVisitNotification vvn)
        {
            var crewInfoDto = new CrewInfoDto
            {
                Id = vvn.CrewInfo.Id.AsString(),
                Captain = vvn.CrewInfo.Captain?.AsString(), 
                CrewCount = vvn.CrewInfo.CrewCount,
                Security = vvn.CrewInfo.SecurityMembers?.ConvertAll(s => s.AsString()),
                ListPerson = new List<PersonInfoDto>()
            };

            if (vvn.CrewInfo?.ListPersonInfo != null)
            {
                foreach (var p in vvn.CrewInfo.ListPersonInfo)
                {
                    if (p != null)
                    {
                        crewInfoDto.ListPerson.Add(new PersonInfoDto
                        {
                            Name = p.Name,
                            CitizenId = p.Id.AsString(),
                            Nationality = p.Nationality,
                        });
                    }
                }
            }

            var containersDto = new List<CargoManifestDto>();
            if (vvn.CargoManifests != null)
            {
                foreach (var cm in vvn.CargoManifests)
                {
                    if (cm == null) continue;

                    var containerDtos = new List<ContainerDto>();
                    if (cm.Containers != null)
                    {
                        foreach (var c in cm.Containers)
                        {
                            if (c != null)
                            {
                                containerDtos.Add(new ContainerDto
                                {
                                    ContainerId = c.Id.AsString(),
                                    CargoType = c.CargoType,
                                    Contents = c.Contents,
                                    Bay = c.Bay,
                                    Row = c.Row,
                                    Tier = c.Tier
                                });
                            }
                        }
                    }

                    containersDto.Add(new CargoManifestDto
                    {
                        Id = cm.Id.AsString(),
                        Type = cm.Type,
                        Containers = containerDtos,
                        TotalContainers = cm.TotalContainers
                    });
                }
            }

            return new VesselVisitNotificationDto
            {
                Id = vvn.Id.AsString(),
                ETA = vvn.ETA,
                ETD = vvn.ETD,
                Status = vvn.Status.ToString(),
                DangerousCargo = vvn.DangerousCargo,
                SpecialInstructions = vvn.SpecialInstructions,
                CrewInfo = crewInfoDto,
                ContainersInfo = containersDto,
                ShippingAgentRepresentativeId = vvn.RepresentativeId?.AsString()
            };
        }

    }
}
