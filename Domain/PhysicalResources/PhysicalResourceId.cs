using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.PhysicalResources
{
    public class PhysicalResourceId : EntityId
    {
        public PhysicalResourceId(Guid value) : base(value) { }

        protected object CreateFromString(string text)
        {
            return new PhysicalResourceId(Guid.Parse(text));
        }

        protected override object createFromString(string text)
        {
            throw new NotImplementedException();
        }
        
        

        public override string AsString() => Value.ToString();
    }
}