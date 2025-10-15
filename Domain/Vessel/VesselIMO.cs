using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.Vessels
{
    public class VesselIMO : EntityId
    {
        [JsonConstructor]
        public VesselIMO(Guid value) : base(value) { }

        public VesselIMO(string value) : base(value) { }

        protected override object createFromString(string text)
        {
            return new Guid(text);
        }

        public override string AsString()
        {
            return ((Guid)base.ObjValue).ToString();
        }

        public Guid AsGuid()
        {
            return (Guid)base.ObjValue;
        }
    }
}
