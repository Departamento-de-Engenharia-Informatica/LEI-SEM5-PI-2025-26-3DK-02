using DDDSample1.Domain.Docks;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.Docks
{
    public class DockRepository : BaseRepository<Dock, DockId>, IDockRepository
    {
    
        public DockRepository(DDDSample1DbContext context):base(context.Docks)
        {
           
        }


    }
}