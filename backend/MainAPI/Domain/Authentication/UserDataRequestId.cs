using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.DataRights
{
    public class UserDataRequestId : EntityId
    {
        [JsonConstructor]
        public UserDataRequestId(Guid value) : base(value) { }

        public UserDataRequestId(string value) : base(value) { }

        private UserDataRequestId() { }

        protected override object createFromString(string text) => Guid.Parse(text);

        public override string AsString() => AsGuid().ToString();

        public new Guid AsGuid() => (Guid)base.ObjValue;
    }
}