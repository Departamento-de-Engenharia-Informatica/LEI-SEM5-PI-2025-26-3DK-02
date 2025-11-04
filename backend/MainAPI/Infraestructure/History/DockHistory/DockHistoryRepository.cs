using DDDSample1.Domain.Docks;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.Docks
{
    public class DockHistoryRepository : BaseRepository<DockHistory, DockHistoryId>, IDockHistoryRepository
    {
    
        public DockHistoryRepository(DDDSample1DbContext context):base(context.DockHistory)
        {
           
        }


    }
}