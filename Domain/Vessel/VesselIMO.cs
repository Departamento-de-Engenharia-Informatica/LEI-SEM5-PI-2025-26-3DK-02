using System;
using System.Linq;
using DDDSample1.Domain.Shared;
using Newtonsoft.Json;

namespace DDDSample1.Domain.Vessels
{
    public class VesselIMO : EntityId
    {
       
        public string ImoNumber { get; private set; }

        [JsonConstructor]
        public VesselIMO(Guid value, string imoNumber) : base(value)
        {
            if (!IsValidIMO(imoNumber))
                throw new BusinessRuleValidationException("Invalid IMO number format. Must be 7 digits with valid check digit.");

            ImoNumber = imoNumber;
        }

        public VesselIMO(string imoNumber) : base(Guid.NewGuid())
        {
            if (!IsValidIMO(imoNumber))
                throw new BusinessRuleValidationException("Invalid IMO number format. Must be 7 digits with valid check digit.");

            ImoNumber = imoNumber;
        }

        protected override object createFromString(string text)
        {
            return new Guid(text);
        }

        public override string AsString()
        {
            Guid obj = (Guid)base.ObjValue;
            return obj.ToString();
        }

        public Guid AsGuid()
        {
            return (Guid)base.ObjValue;
        }

        public static bool IsValidIMO(string imo)
        {
            if (string.IsNullOrWhiteSpace(imo) || imo.Length != 7 || !imo.All(char.IsDigit))
                return false;

            int checkDigit = imo[^1] - '0';
            int sum = 0;
            for (int i = 0; i < 6; i++)
                sum += (imo[i] - '0') * (7 - i);

            return sum % 10 == checkDigit;
        }

        public override string ToString()
        {
            return $"{ImoNumber} ({AsGuid()})";
        }
    }
}
