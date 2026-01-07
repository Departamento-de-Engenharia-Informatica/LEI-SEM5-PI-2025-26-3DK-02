using DDDSample1.Domain.Shared;
using DDDSample1.Domain.ShippingAgentRepresentative;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselTypes;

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
        private readonly IDockRepository _repo_dock;

        private readonly IVesselRepository _repo_vessel;

        private readonly IVesselTypeRepository _repo_vesselType;

        public VesselVisitNotificationService(
            IUnitOfWork unitOfWork,
            IVesselVisitNotificationRepository repo,
            IPersonInfoRepository repo_person,
            ICargoManifestRepository repo_cargo,
            IContainerRepository repo_container,
            IShippingAgentRepresentativeRepository repo_representative,
            IDockRepository repo_dock,
            IVesselRepository repo_vessel,
            IVesselTypeRepository repo_vesselType)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
            _repo_person = repo_person;
            _repo_cargo = repo_cargo;
            _repo_container = repo_container;
            _repo_representative = repo_representative;
            _repo_dock = repo_dock;
            _repo_vessel = repo_vessel;
            _repo_vesselType = repo_vesselType;
        }

        public async Task<List<VesselVisitNotificationDto>> GetAllAsync()
        {
            var list = await _repo.GetAllWithIncludesAsync();
            return list.Select(vvn => ToDTO(vvn)).ToList();
        }

        public async Task<VesselVisitNotificationDto> GetByIdAsync(VesselVisitNotificationID id)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(id);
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
                }
                else if (person.Avaiable == false)
                {
                    throw new BusinessRuleValidationException(
                        $"Crew member with ID '{crewDto}' is already registered in a Vessel Visit Notification.");
                }
                crewMembers.Add(person);
            }

            //Vessels
            if (dto.VesselsDto == null)
                throw new BusinessRuleValidationException("VesselsDto list is null!");

            var vessels = new List<Vessel>();


                
                foreach (var vesselDto in dto.VesselsDto)
            {
                    var vessel = await _repo_vessel.GetByIdAsync(new VesselId(vesselDto.Id));
                    if (vessel == null)
                {
                    var vesselType = await _repo_vesselType.GetByIdAsync(new VesselTypeId(vesselDto.VesselTypeId));

                    if (vesselType == null)
                    {
                        throw new BusinessRuleValidationException(
                            $"VesselType with ID '{vesselDto.VesselTypeId}' not found.");
                    }
                            
                        vessel = new Vessel(vesselDto.IMO, vesselDto.Name, vesselType, vesselDto.OperatorName);
                        await _repo_vessel.AddAsync(vessel);
                    }
                    vessels.Add(vessel);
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
            
// --- NOVA LÓGICA DE VALIDAÇÃO DA DOCA ---
            Dock assignedDock = null;
            if (!string.IsNullOrWhiteSpace(dto.AssignedDockId))
            {
                var dockId = new DockId(dto.AssignedDockId);
                assignedDock = await _repo_dock.GetByIdAsync(dockId);

                if (assignedDock == null)
                    throw new BusinessRuleValidationException($"Dock with ID '{dto.AssignedDockId}' not found.");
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
                representative,
                vessels,
                assignedDock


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
                
                var cargoManifest = new CargoManifest(cmDto.Type, containers, vvn, cmDto.ProcessingTime);
                vvn.AddCargoManifest(cargoManifest);
                await _repo_cargo.AddAsync(cargoManifest);
            }

            await _repo.AddAsync(vvn);
            await _unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }
        
        public async Task<VesselVisitNotificationDto> UpdateETAETDAsync(Guid id, string newETA, string newETD)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));
            if (vvn.Status != "in progress")
                throw new BusinessRuleValidationException(
                    $"Cannot update VesselVisitNotification with status '{vvn.Status}'. Only 'in progress' is allowed."
                );
            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");

            vvn.ChangeETA(newETA);
            vvn.ChangeETD(newETD);

            await _unitOfWork.CommitAsync();
            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> UpdateSpecialInstructionsAsync(Guid id, string instructions)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));
            if (vvn.Status != "in progress")
                throw new BusinessRuleValidationException(
                    $"Cannot update VesselVisitNotification with status '{vvn.Status}'. Only 'in progress' is allowed."
                );
            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");

            vvn.ChangeSpecialInstructions(instructions);

            await _unitOfWork.CommitAsync();
            return ToDTO(vvn);
        }
        
        public async Task<VesselVisitNotificationDto> ToggleDangerousCargoAsync(Guid id)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));
            if (vvn.Status != "in progress")
                throw new BusinessRuleValidationException(
                    $"Cannot update VesselVisitNotification with status '{vvn.Status}'. Only 'in progress' is allowed."
                );
            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");

            vvn.ChangeDangerousCargo();

            await _unitOfWork.CommitAsync();
            return ToDTO(vvn);
        }
        
        public async Task<VesselVisitNotificationDto> AddCargoManifestAsync(Guid id, CargoManifestDto cmDto)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));
            if (vvn.Status != "in progress")
                throw new BusinessRuleValidationException(
                    $"Cannot update VesselVisitNotification with status '{vvn.Status}'. Only 'in progress' is allowed."
                );
            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");

            if (cmDto.Containers == null || cmDto.Containers.Count == 0)
                throw new BusinessRuleValidationException("Containers list cannot be empty.");

            var containers = new List<Container>();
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

            var manifest = new CargoManifest(cmDto.Type, containers, vvn, cmDto.ProcessingTime);
            vvn.AddCargoManifest(manifest);
            await _repo_cargo.AddAsync(manifest);

            await _unitOfWork.CommitAsync();
            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> RemoveCargoManifestAsync(Guid id, string type)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));

            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");

            if (vvn.Status != "in progress")
                throw new BusinessRuleValidationException(
                    $"Cannot update VesselVisitNotification with status '{vvn.Status}'. Only 'in progress' is allowed."
                );

            if (!Enum.TryParse<ManifestType>(type, true, out var manifestTypeEnum))
                throw new BusinessRuleValidationException($"Invalid CargoManifest type '{type}'. Use 'Loading' or 'Unloading'.");

            var manifest = vvn.CargoManifests.FirstOrDefault(m => m.Type == manifestTypeEnum);
            if (manifest == null)
                throw new BusinessRuleValidationException($"CargoManifest of type '{type}' not found.");

            vvn.RemoveCargoManifest(manifest);
            await _unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }

        public async Task<VesselVisitNotificationDto> SubmitVesselVisitAsync(Guid id)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));
            if (vvn.Status != "in progress")
                throw new BusinessRuleValidationException(
                    $"Cannot update VesselVisitNotification with status '{vvn.Status}'. Only 'in progress' is allowed."
                );
            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");
            foreach (var p in vvn.CrewMembers)
            {
                if (!p.Avaiable)
                {
                    throw new BusinessRuleValidationException(
                        $"The member with NIF '{p.Id.AsString()}' is already assigned in another crew.");
                }
            }

            vvn.Submit(); 
            await _unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }
        
        public async Task<ApproveVesselVisitNotificationDTO> ApproveAsync(Guid id, ApproveVesselVisitNotificationDTO dto)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));

            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");
    
            var dock = await _repo_dock.GetByIdAsync(new DockId(dto.AssignedDock));
            if (dock == null)
                throw new BusinessRuleValidationException($"Dock with ID '{dto.AssignedDock}' not found.");

            var decisionLog = vvn.Approve(dto.OfficerId, dto.AssignedDock);

            await _unitOfWork.CommitAsync();

            return new ApproveVesselVisitNotificationDTO(
                decisionLog.OfficerId,
                decisionLog.Reason
            );
        }

        public async Task<RejectVesselVisitNotificationDTO> RejectAsync(Guid id, RejectVesselVisitNotificationDTO dto)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));

            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");

            var decisionLog = vvn.Reject(dto.OfficerId, dto.Reason);

            await _unitOfWork.CommitAsync();

            return new RejectVesselVisitNotificationDTO(
                decisionLog.OfficerId,
                decisionLog.Reason
            );
        }

        public async Task<VesselVisitNotificationDto> SetRejectedToInProcess(Guid id)
        {
            var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(id));
            if (vvn == null)
                throw new BusinessRuleValidationException($"VesselVisitNotification with ID '{id}' not found.");
            if (vvn.Status != "Rejected")
            {
                throw new BusinessRuleValidationException($"Cannot set to 'in progress' with status '{vvn.Status}'.");
            }
            
            vvn.InProgressAgain();
            await _unitOfWork.CommitAsync();
            return ToDTO(vvn);
        }

        public async Task<List<VesselVisitNotificationDto>> GetByStatus(string status)
        {
            var listVvn = await _repo.GetAllWithIncludesAsync();
            
            List<VesselVisitNotificationDto> result = new List<VesselVisitNotificationDto>();

            foreach (var vvn in listVvn)
            {
                if (vvn.Status == status)
                {
                    result.Add(ToDTO(vvn));
                }
            }

            if (listVvn.Count == 0)
            {
                throw new BusinessRuleValidationException($"No VesselVisitNotifications found for status '{status}'.");
            }
            return result;
        }

        public async Task<List<VesselVisitNotificationStatusDto>> GetAllStatusByRepresentativeId(Guid representativeId)
        {
            var listVvn = await _repo.GetAllWithIncludesAsync();

            var filtered = listVvn
                .Where(vvn => vvn.RepresentativeId != null && vvn.RepresentativeId.AsGuid() == representativeId)
                .Select(vvn => new VesselVisitNotificationStatusDto
                {
                    Id = vvn.Id.AsGuid(),
                    Status = vvn.Status
                })
                .ToList();

            if (!filtered.Any())
                throw new BusinessRuleValidationException(
                    $"No VesselVisitNotifications found for Representative ID '{representativeId}'."
                );

            return filtered;
        }


        public async Task<List<VesselVisitNotificationStatusDto>> GetAllStatuses()
        {
            // Busca todas VVNs com includes
            var listVvn = await _repo.GetAllWithIncludesAsync();

            // Mapeia para DTO apenas com Id e Status
            var result = listVvn
                .Select(vvn => new VesselVisitNotificationStatusDto
                {
                    Id = vvn.Id.AsGuid(),
                    Status = vvn.Status
                })
                .ToList();

            return result;
        }

        public async Task<List<VesselVisitNotificationDto>> GetVesselVisitNotificationsByVesselIdAsync(Guid vesselId)
        {
            

            var listVvn = await _repo.GetAllWithIncludesAsync();

            var filtered = listVvn
                .Where(vvn => vvn.vessels.Any(v => v.Id.AsGuid() == vesselId))
                .Select(vvn => ToDTO(vvn))
                .ToList();

            return filtered;
        }

        public async Task<List<VesselVisitNotificationDto>> GetVesselVisitNotificationsByRepresentativeIdAsync(Guid representativeId)
        {
            var listVvn = await _repo.GetAllWithIncludesAsync();

            var filtered = listVvn
                .Where(vvn => vvn.RepresentativeId != null && vvn.RepresentativeId.AsGuid() == representativeId)
                .Select(vvn => ToDTO(vvn))
                .ToList();

            return filtered;
        }
        
        public async Task<List<VesselVisitNotificationDto>> GetVesselVisitNotificationsByTimeFrameAsync(DateTime start, DateTime end)
        {
            var listVvn = await _repo.GetAllWithIncludesAsync();

            var filtered = listVvn
                .Where(vvn =>
                {
                    bool validEta = DateTime.TryParse(vvn.ETA, out DateTime eta);
                    bool validEtd = DateTime.TryParse(vvn.ETD, out DateTime etd);

                    if (!validEta || !validEtd) return false;

                    // VVNs que começam ou terminam dentro do intervalo
                    return eta <= end && etd >= start;
                })
                .Select(vvn => ToDTO(vvn))
                .ToList();

            return filtered;
        }
        
        public async Task<VesselVisitNotificationDto> DeleteAsync(VesselVisitNotificationID id)
        {
            var vvn = await this._repo.GetByIdAsync(id); 

            if (vvn == null)
                return null;   
            
            this._repo.Remove(vvn);
            await this._unitOfWork.CommitAsync();

            return ToDTO(vvn);
        }
        
        public class PrologVesselResult
        {
            public List<string> Facts { get; set; } = new List<string>();
            public List<string> Warnings { get; set; } = new List<string>();
        }

        public async Task<PrologVesselResult> GetVesselsForPrologWithWarningsAsync(DateTime start, DateTime end)
        {
            if (start == end)
            {
                end = start.Date.AddDays(1).AddTicks(-1); 
            }
            int loadTime = 0, unloadTime = 0, limitVessels = 1;
            var listVvn = await GetVesselVisitNotificationsByTimeFrameAsync(start, end);

            var result = new PrologVesselResult();

            foreach (var vvnDto in listVvn)
            {
                var vvn = await _repo.GetByIdWithIncludesAsync(new VesselVisitNotificationID(vvnDto.Id));
                if (!DateTime.TryParse(vvn.ETA, out DateTime eta) ||
                    !DateTime.TryParse(vvn.ETD, out DateTime etd))
                    continue;

                if (eta > end || etd < start)
                    continue;

                if (vvn.vessels.Count > limitVessels)
                {
                    result.Warnings.Add(
                        $"Attention: Insufficient operational workers and cranes to deal with {vvn.vessels.Count} vessels between {eta:HH:mm}–{etd:HH:mm}."
                    );
                }

                if (vvn.CargoManifests != null)
                {
                    foreach (var manifest in vvn.CargoManifests)
                    {
                        if (manifest.Type == ManifestType.Loading)
                            loadTime = manifest.ProcessingTime;
                        if  (manifest.Type == ManifestType.Unloading)
                            unloadTime = manifest.ProcessingTime;
                    }
                }

                foreach (var vessel in vvn.vessels)
                {
                    int etaHours = eta.Hour + eta.Day * 24;
                    int etdHours = etd.Hour + etd.Day * 24;


                    string fact = $"vessel({vessel.Name}, {etaHours}, {etdHours}, {unloadTime}, {loadTime}).";
                    result.Facts.Add(fact);
                }
            }

            return result;
        }
        
        private VesselVisitNotificationDto ToDTO(VesselVisitNotification vvn)
        {
            var approvedDockId = vvn.DecisionLogs
                .FirstOrDefault(dl => dl.Decision == "Approved")?.Reason;
            
            // Lógica combinada: Se tiver AssignedDockId na entidade usa esse, senão tenta ver se foi aprovada
            var finalDockId = vvn.AssignedDockId?.AsString() ?? approvedDockId ?? string.Empty;
            
            return new VesselVisitNotificationDto
            {
                Id = vvn.Id?.AsString() ?? string.Empty,
                ETA = vvn.ETA,
                ETD = vvn.ETD,
                CaptainId = vvn.Captain ?? string.Empty,

                SecurityMembersIds = vvn.SecurityMembers?.Select(s => s)?.ToList() ?? new List<string>(),

                CrewDto = vvn.CrewMembers?.Select(c => new PersonInfoDto
                {
                    Name = c?.Name ?? string.Empty,
                    CitizenId = c?.Id?.AsString() ?? string.Empty,
                    Nationality = c?.Nationality ?? string.Empty,
                    Avaiable = c?.Avaiable ?? false
                }).ToList() ?? new List<PersonInfoDto>(),

                VesselsDto = vvn.vessels?.Select(v => new VesselDto
                {

                    IMO = v?.IMO ?? string.Empty,
                    Name = v?.Name ?? string.Empty,
                    VesselTypeId = v?.Type?.Id.AsString() ?? string.Empty,
                    OperatorName = v?.OperatorName ?? string.Empty


                }

                ).ToList() ?? new List<VesselDto>(),



                ContainersInfo = vvn.CargoManifests?.Select(cm => new CargoManifestDto
                {
                    Type = cm?.Type ?? 0,
                    Containers = cm?.Containers?.Select(c => new ContainerDto
                    {
                        ContainerId = c?.Id?.AsString() ?? string.Empty,
                        CargoType = c?.CargoType ?? 0,
                        Contents = c?.Contents ?? string.Empty,
                        Bay = c?.Bay ?? 0,
                        Row = c?.Row ?? 0,
                        Tier = c?.Tier ?? 0
                    }).ToList() ?? new List<ContainerDto>(),
                    TotalContainers = cm?.TotalContainers ?? 0,
                    ProcessingTime = cm?.ProcessingTime ?? 0
                }).ToList() ?? new List<CargoManifestDto>(),

                ShippingAgentRepresentativeId = vvn.Representative?.Id?.AsString() ?? string.Empty,
                DangerousCargo = vvn.DangerousCargo,
                SpecialInstructions = vvn.SpecialInstructions ?? string.Empty,
                Status = vvn.Status ?? string.Empty,
                AssignedDockId = finalDockId
            };
        }
    }
}
