
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public interface ICargoManifestRepository: IRepository<CargoManifest, CargoManifestId>
    {
    }
}