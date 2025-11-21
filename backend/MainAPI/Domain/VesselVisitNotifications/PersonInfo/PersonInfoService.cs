using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class PersonInfoService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IPersonInfoRepository _repo;

        public PersonInfoService(IUnitOfWork unitOfWork, IPersonInfoRepository repo)
        {
            _unitOfWork = unitOfWork;
            _repo = repo;
        }

        // ------------------------
        // GET ALL
        // ------------------------
        public async Task<List<PersonInfoDto>> GetAllAsync()
        {
            var list = await _repo.GetAllAsync();

            return list.Select(p => new PersonInfoDto
            {
                Name = p.Name,
                CitizenId = p.Id.AsString(),
                Nationality = p.Nationality,
                Avaiable = p.Avaiable
            }).ToList();
        }

        // ------------------------
        // GET BY ID
        // ------------------------
        public async Task<PersonInfoDto> GetByIdAsync(string id)
        {
            var person = await _repo.GetByIdAsync(new PersonInfoId(id));

            if (person == null)
                return null;

            return new PersonInfoDto
            {
                Name = person.Name,
                CitizenId = person.Id.AsString(),
                Nationality = person.Nationality,
                Avaiable = person.Avaiable
            };
        }

        // ------------------------
        // CREATE
        // ------------------------
        public async Task<PersonInfoDto> CreateAsync(CreatePersonInfoDto dto)
        {
            var person = new PersonInfo(dto.Name, dto.CitizenId, dto.Nationality);

            await _repo.AddAsync(person);
            await _unitOfWork.CommitAsync(); // commit via injected UnitOfWork

            return new PersonInfoDto
            {
                Name = person.Name,
                CitizenId = person.Id.AsString(),
                Nationality = person.Nationality,
                Avaiable = person.Avaiable
            };
        }

        // ------------------------
        // UPDATE
        // ------------------------
        public async Task<PersonInfoDto> UpdateAsync(string id, UpdatePersonInfoDto dto)
        {
            var person = await _repo.GetByIdAsync(new PersonInfoId(id));

            if (person == null)
                return null;

            person.Avaiable = dto.Avaiable;

            // Update via reflection because PersonInfo has private setters
            typeof(PersonInfo).GetProperty("Name")?.SetValue(person, dto.Name);
            typeof(PersonInfo).GetProperty("Nationality")?.SetValue(person, dto.Nationality);

            await _unitOfWork.CommitAsync(); // commit

            return new PersonInfoDto
            {
                Name = person.Name,
                CitizenId = person.Id.AsString(),
                Nationality = person.Nationality,
                Avaiable = person.Avaiable
            };
        }

        // ------------------------
        // DELETE
        // ------------------------
        public async Task<bool> DeleteAsync(string id)
        {
            var person = await _repo.GetByIdAsync(new PersonInfoId(id));
            if (person == null)
                return false;

            _repo.Remove(person);
            await _unitOfWork.CommitAsync(); // commit

            return true;
        }
    }
}
