using DDDSample1.Domain.StorageArea;
using DDDSample1.Infrastructure.Shared;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DDDSample1.Infrastructure.StorageArea
{
    public class StorageAreaRepository : BaseRepository<DDDSample1.Domain.StorageArea.StorageArea, StorageAreaId>, IStorageAreaRepository
    {
        private readonly DDDSample1DbContext _context;

        public StorageAreaRepository(DDDSample1DbContext context) : base(context.StorageArea) => _context = context;

        public override async Task<List<DDDSample1.Domain.StorageArea.StorageArea>> GetAllAsync()
        {
            // Inclui os docks associados para evitar Lazy Loading
            return await _context.StorageAreas
                .Include(sa => sa.ServedDocks)
                .ToListAsync();
        }

        public override async Task<StorageArea?> GetByIdAsync(StorageAreaId id)
        {
            return await _context.StorageAreas
                .Include(sa => sa.ServedDocks)
                .FirstOrDefaultAsync(sa => sa.Id.Equals(id));
        }
    }
}
