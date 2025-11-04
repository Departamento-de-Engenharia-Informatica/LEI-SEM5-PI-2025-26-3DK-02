
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.StorageArea
{
    public interface IStorageAreaRepository: IRepository<StorageArea, StorageAreaId>
    {
    }
}