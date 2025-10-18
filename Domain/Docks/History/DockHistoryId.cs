using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.Docks
{
    public class DockHistoryId : EntityId
    {
        [JsonConstructor]
        public DockHistoryId(Guid value) : base(value) { }

        public DockHistoryId(string value) : base(value) { }

        private DockHistoryId() { } // Para EF

        protected override object createFromString(string text) => Guid.Parse(text);

        public override string AsString() => AsGuid().ToString();

        public new Guid AsGuid() => (Guid)base.ObjValue;
    }
}
