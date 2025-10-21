using System;
using System.Text.RegularExpressions;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class PersonInfoId : EntityId
    {
        private static readonly Regex NifRegex = new(@"^PT\d{8}$", RegexOptions.Compiled);

        [JsonConstructor]
        public PersonInfoId(string value) : base(value)
        {
            if (!NifRegex.IsMatch(value))
                throw new ArgumentException($"PersonId inválido. Deve ser um NIF válido: {value}");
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