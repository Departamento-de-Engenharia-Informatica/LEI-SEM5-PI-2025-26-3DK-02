using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselTypes
{
    public class VesselTypeId : EntityId
    {
        public VesselTypeId(Guid value) : base(value) { }

        protected override object createFromString(string text)
        {
            return new VesselTypeId(Guid.Parse(text));
        }

        public override string AsString()
        {
            return Value.ToString();
        }

       public Guid AsGuid()
{
    return Guid.TryParse(Value, out var guid) ? guid : Guid.Empty;
}

    }
}
