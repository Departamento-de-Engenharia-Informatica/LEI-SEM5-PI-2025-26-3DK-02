using DDDSample1.Domain.Shared;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;


namespace DDDSample1.Domain.Docks
{
    public interface IDockRepository: IRepository<Dock, DockId>
    {
        Task<List<Dock>> GetByNameAsync(string name);
        Task<List<Dock>> GetByVesselTypeAsync(Domain.VesselTypes.VesselType vesselType);
    }
}