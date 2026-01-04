using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Domain.DataRights
{
    public interface IUserDataRequestRepository : IRepository<UserDataRequest, UserDataRequestId>
    {
        Task<List<UserDataRequest>> GetByUserIdAsync(AppUserId userId);
        
        Task<List<UserDataRequest>> GetByTypeAsync(DataRequestType type);
    }
}