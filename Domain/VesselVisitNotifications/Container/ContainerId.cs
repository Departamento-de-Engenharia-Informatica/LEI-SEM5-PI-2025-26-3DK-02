using System;
using System.Text.RegularExpressions;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class ContainerId : EntityId
    {
        private static readonly Regex IsoRegex = 
            new(@"^[A-Z]{4}\d{7}$", RegexOptions.Compiled); 

        [JsonConstructor]
        public ContainerId(string value) : base(value)
        {
            if (!IsValidIso(value))
                throw new ArgumentException($"ContainerId inválido segundo ISO 6346: {value}");
        }

        private bool IsValidIso(string value)
        {
            return IsoRegex.IsMatch(value);
        }

        override
        protected object createFromString(string text)
        {
            return text; 
        }

        override
        public string AsString()
        {
            return (string)base.ObjValue;
        }
    }
}
