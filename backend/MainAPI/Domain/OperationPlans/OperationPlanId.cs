using DDDSample1.Domain.Shared;
using System;
using Newtonsoft.Json;

namespace DDDSample1.Domain.OperationPlans
{
    public class OperationPlanId : EntityId
    {
       [JsonConstructor]
        public OperationPlanId(Guid value) : base(value)
        {
        }

        public OperationPlanId(String value) : base(value)
        {
        }

        // Para EF
        protected OperationPlanId() { }

        override
        protected Object createFromString(String text){
            return new Guid(text);
        }

        override
        public String AsString(){
            Guid obj = (Guid) base.ObjValue;
            return obj.ToString();
        }
        
        public Guid AsGuid(){
            return (Guid) base.ObjValue;
        }
    }
}
