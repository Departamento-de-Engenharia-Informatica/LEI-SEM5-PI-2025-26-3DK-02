using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Shared;
using System.Threading.Tasks;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using System.Linq;
using DDDSample1.Domain.Qualifications;

namespace DDDSample1.Infrastructure.Qualifications
{
    public class QualificationRepository : BaseRepository<Qualification, QualificationCode>, IQualificationRepository
    {
        private readonly DDDSample1DbContext _context;

        public QualificationRepository(DDDSample1DbContext context) 
            : base(context.Qualifications)
        {
            _context = context;
        }

        public async Task<List<Qualification>> GetByNameAsync(string name)
        {
            return await _context.Qualifications
                .Where(q => q.Name.Contains(name))
                .ToListAsync();
        }
    }
}