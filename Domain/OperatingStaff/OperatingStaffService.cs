using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.OperatingStaff
{
    public class OperatingStaffService
    {
        private readonly IOperatingStaffRepository _repo;
        private readonly IUnitOfWork _unitOfWork;

        public OperatingStaffService(IOperatingStaffRepository repo, IUnitOfWork unitOfWork)
        {
            _repo = repo;
            _unitOfWork = unitOfWork;
        }

        public async Task<List<OperatingStaffDto>> GetAllAsync(string? filter = null)
        {
            var all = await _repo.GetAllAsync();

            // Filtragem simples (id, nome, qualificações, estado)
            if (!string.IsNullOrWhiteSpace(filter))
            {
                all = all.Where(o =>
                    o.MechanographicNumber.Contains(filter) ||
                    o.ShortName.Contains(filter) ||
                    o.Qualifications.Any(q => q.Contains(filter)) ||
                    o.Status.Contains(filter)
                ).ToList();
            }

            return all.Select(MapToDto).ToList();
        }

        public async Task<OperatingStaffDto> AddAsync(CreatingOperatingStaffDto dto)
        {
            var staff = new OperatingStaff(
                dto.MechanographicNumber,
                dto.ShortName,
                dto.Email,
                dto.Phone,
                dto.Qualifications,
                dto.OperationalWindow
            );

            await _repo.AddAsync(staff);
            await _unitOfWork.CommitAsync();

            return MapToDto(staff);
        }

        public async Task<OperatingStaffDto?> UpdateAsync(OperatingStaffId id, UpdatingOperatingStaffDto dto)
        {
            var staff = await _repo.GetByIdAsync(id);
            if (staff == null) return null;

            staff.UpdateInfo(dto.ShortName, dto.Email, dto.Phone, dto.Qualifications, dto.OperationalWindow, dto.Status);
            await _unitOfWork.CommitAsync();

            return MapToDto(staff);
        }

        public async Task<OperatingStaffDto?> DeactivateAsync(OperatingStaffId id)
        {
            var staff = await _repo.GetByIdAsync(id);
            if (staff == null) return null;

            staff.Deactivate();
            await _unitOfWork.CommitAsync();
            return MapToDto(staff);
        }

        public async Task<OperatingStaffDto?> ReactivateAsync(OperatingStaffId id)
        {
            var staff = await _repo.GetByIdAsync(id);
            if (staff == null) return null;

            staff.Reactivate();
            await _unitOfWork.CommitAsync();
            return MapToDto(staff);
        }

        private static OperatingStaffDto MapToDto(OperatingStaff s) => new OperatingStaffDto
        {
            Id = s.Id.AsGuid(),
            MechanographicNumber = s.MechanographicNumber,
            ShortName = s.ShortName,
            Email = s.Email,
            Phone = s.Phone,
            Qualifications = s.Qualifications,
            OperationalWindow = s.OperationalWindow,
            Status = s.Status,
            Active = s.Active
        };
    }
}
