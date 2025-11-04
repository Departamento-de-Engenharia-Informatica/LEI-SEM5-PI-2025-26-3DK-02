using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.StorageArea
{
    public class StorageAreaId : EntityId
    {
        [JsonConstructor]
        public StorageAreaId(Guid value) : base(value) { }

        public StorageAreaId(string value) : base(value) { }

        private StorageAreaId() { } // Para EF

        protected override object createFromString(string text) => Guid.Parse(text);

        public override string AsString() => AsGuid().ToString();

        public new Guid AsGuid() => (Guid)base.ObjValue;
    }
}
