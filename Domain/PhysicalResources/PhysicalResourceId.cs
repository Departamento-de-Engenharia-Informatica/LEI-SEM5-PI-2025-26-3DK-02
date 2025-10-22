using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.PhysicalResources
{
    public class PhysicalResourceId : EntityId
    {
        public PhysicalResourceId(Guid value) : base(value) { }

        public PhysicalResourceId(string value) : base(Guid.Parse(value)) { }

        // Cria o valor GUID a partir de string (para EF e serialização)
        protected override object createFromString(string text)
        {
            return Guid.Parse(text);
        }

        // Evita recursão — não usa Value, acede diretamente a ObjValue
        public override string AsString()
        {
            return ((Guid)this.ObjValue).ToString();
        }
    }
}