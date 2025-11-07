using System;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.Authentication
{
    public class AppUserId : EntityId
    {
        [JsonConstructor]
        public AppUserId(string value) : base(value)
        {
        }
        protected override object createFromString(string text)
        {
            return text;
        }

        public override string AsString()
        {
            return (string)base.ObjValue;
        }
    }
}