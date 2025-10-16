using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Families
{
    public class FamilyId : EntityId
    {

        public FamilyId(Guid value) : base(value)
        {

        }


        // Para EF
        protected FamilyId() { }

        public Guid AsGuid()
        {
            return (Guid)base.ObjValue;
        }

        override
        protected Object createFromString(String text)
        {
            return text;
        }
        override
        public String AsString(){
            return (String) base.Value;
        }
    }
}