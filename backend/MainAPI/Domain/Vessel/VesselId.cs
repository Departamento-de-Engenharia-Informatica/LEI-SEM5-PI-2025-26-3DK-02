using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;


namespace DDDSample1.Domain.Vessels
{
    public class VesselId : EntityId
    {
       [JsonConstructor]
        public VesselId(Guid value) : base(value)
        {
        }

        public VesselId(String value) : base(value)
        {
        }

        // Para EF
        protected VesselId() { }

        override
        protected  Object createFromString(String text){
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