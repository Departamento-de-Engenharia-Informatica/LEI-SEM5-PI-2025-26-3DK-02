using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.ShippingAgents
{
    public class ShippingAgentId : EntityId
    {
        [JsonConstructor]
        public ShippingAgentId(Guid value) : base(value) { }

        public ShippingAgentId(string value) : base(value) { }

        private ShippingAgentId() { } // Para EF Core

        protected override object createFromString(string text) => Guid.Parse(text);

        public override string AsString() => AsGuid().ToString();

        public new Guid AsGuid() => (Guid)base.ObjValue;
    }
}
