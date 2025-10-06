using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Infrastructure.Shared
{
    public class BaseRepository<TEntity, TEntityId> : IRepository<TEntity, TEntityId>
        where TEntity : Entity<TEntityId>
        where TEntityId : EntityId
    {
        protected readonly DDDSample1DbContext _context;
        protected readonly DbSet<TEntity> _objs;

        public BaseRepository(DDDSample1DbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _objs = context.Set<TEntity>();
        }

        public async Task<List<TEntity>> GetAllAsync()
        {
            return await _objs.ToListAsync();
        }

        public async Task<TEntity> GetByIdAsync(TEntityId id)
        {
            return await _objs.Where(x => id.Equals(x.Id)).FirstOrDefaultAsync();
        }

        public async Task<List<TEntity>> GetByIdsAsync(List<TEntityId> ids)
        {
            return await _objs.Where(x => ids.Contains(x.Id)).ToListAsync();
        }

        public async Task<TEntity> AddAsync(TEntity obj)
        {
            var ret = await _objs.AddAsync(obj);
            return ret.Entity;
        }

        public void Remove(TEntity obj)
        {
            _objs.Remove(obj);
        }
    }
}
