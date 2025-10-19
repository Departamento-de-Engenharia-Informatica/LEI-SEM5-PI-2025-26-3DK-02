using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Qualifications
{
    public class QualificationService
    {
        private readonly IQualificationRepository _repo;
        private readonly IUnitOfWork _unitOfWork;

        public QualificationService(IQualificationRepository repo, IUnitOfWork unitOfWork)
        {
            this._repo = repo;
            this._unitOfWork = unitOfWork;
        }

        public async Task<List<QualificationDto>> GetAllAsync(string search = null)
        {
            List<Qualification> list;

            if (!string.IsNullOrEmpty(search))
                list = await _repo.GetByNameAsync(search);
            else
                list = await _repo.GetAllAsync();

            return list.ConvertAll(q => ToDto(q));
        }

        public async Task<QualificationDto> GetByIdAsync(QualificationCode id)
        {
            var qualification = await _repo.GetByIdAsync(id);
            return qualification == null ? null : ToDto(qualification);
        }

        public async Task<QualificationDto> AddAsync(CreatingQualificationDto dto)
        {
            var qualification = new Qualification(dto.Name);
            await _repo.AddAsync(qualification);
            await _unitOfWork.CommitAsync();

            return ToDto(qualification);
        }

        private QualificationDto ToDto(Qualification qualification)
        {
            return new QualificationDto
            {
                Id = qualification.Id.AsGuid(),
                Name = qualification.Name,
                Active = qualification.Active
            };
        }

        public async Task<QualificationDto> UpdateAsync(QualificationDto dto)
        {
            var qualification = await _repo.GetByIdAsync(new QualificationCode(dto.Id));
            if (qualification == null) return null;

            qualification.Update(dto.Name);

            await _unitOfWork.CommitAsync();

            return ToDto(qualification);
        }
    }
}