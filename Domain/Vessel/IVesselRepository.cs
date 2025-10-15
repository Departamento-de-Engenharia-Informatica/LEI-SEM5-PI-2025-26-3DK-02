using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Vessels
{
    public interface IVesselRepository : IRepository<Vessel, VesselIMO>
    {
        Task<Vessel> GetByIMOAsync(string imo);
        Task<List<Vessel>> GetByNameOrOperatorAsync(string search);
    }
}
