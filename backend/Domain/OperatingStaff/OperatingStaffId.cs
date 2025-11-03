using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.OperatingStaff
{
    public class OperatingStaffId : EntityId
    {
        [JsonConstructor]
        public OperatingStaffId(Guid value) : base(value) { }
        public OperatingStaffId(string value) : base(value) { }
        private OperatingStaffId() { }
        protected override object createFromString(string text) => Guid.Parse(text);
        public override string AsString() => AsGuid().ToString();
        public new Guid AsGuid() => (Guid)ObjValue;
    }
}
