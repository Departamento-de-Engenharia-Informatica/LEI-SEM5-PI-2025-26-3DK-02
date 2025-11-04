using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.Categories
{
    public class CategoryId : EntityId
    {
        [JsonConstructor]
        public CategoryId(Guid value) : base(value) { }

        public CategoryId(string value) : base(value) { }

        private CategoryId() { } // Para EF

        protected override object createFromString(string text) => Guid.Parse(text);

        public override string AsString() => AsGuid().ToString();

        public new Guid AsGuid() => (Guid)base.ObjValue;
    }
}
