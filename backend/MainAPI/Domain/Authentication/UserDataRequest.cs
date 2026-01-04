using DDDSample1.Domain.Shared;
using System;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Domain.DataRights
{
    public enum DataRequestType { Export, Rectification, Deletion }

    public class UserDataRequest : Entity<UserDataRequestId>, IAggregateRoot
    {
        public AppUserId UserEmail { get; private set; }
        public DataRequestType RequestType { get; private set; }
        public DateTime RequestedAt { get; private set; }

        private UserDataRequest() { }
        
        public UserDataRequest(AppUserId userEmail, DataRequestType requestType)
        {
            this.Id = new UserDataRequestId(Guid.NewGuid());
            this.UserEmail = userEmail;
            this.RequestType = requestType;
            this.RequestedAt = DateTime.UtcNow;
        }
    }
}
