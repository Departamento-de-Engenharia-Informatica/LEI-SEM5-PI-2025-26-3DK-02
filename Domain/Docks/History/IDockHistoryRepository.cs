
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Docks
{
    public interface IDockHistoryRepository: IRepository<DockHistory, DockHistoryId>
    {
    }
}