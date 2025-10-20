using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Shared;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    public class CargoManifestRepository : BaseRepository<CargoManifest, CargoManifestId>, ICargoManifestRepository
    {
    
        public CargoManifestRepository(DDDSample1DbContext context):base(context.CargoManifests)
        {
           
        }
    }
}