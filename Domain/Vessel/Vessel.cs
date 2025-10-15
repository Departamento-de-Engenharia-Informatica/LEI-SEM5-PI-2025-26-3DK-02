using System;
using System.Linq;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Domain.Vessels
{
    public class Vessel : Entity<VesselIMO>
    {
        public VesselIMO Id { get; private set; }  // Serve como Id
        public string IMO { get; private set; }  
        public string Name { get; private set; }
        public VesselType Type { get; private set; }
        public string OperatorName { get; private set; }

        private Vessel() { } // Para EF Core

        public Vessel(string imo, string name, VesselType type, string operatorName)
        {
            if (!IsValidIMO(imo))
                throw new BusinessRuleValidationException("Invalid IMO number. Must be 7 digits with a valid check digit.");

            Id = new VesselIMO(Guid.NewGuid()); // Cria o Id aqui
            IMO = imo;
            Name = name;
            Type = type;
            OperatorName = operatorName;
        }

        public void Update(string name, VesselType type, string operatorName)
        {
            Name = name;
            Type = type;
            OperatorName = operatorName;
        }

        private bool IsValidIMO(string imo)
        {
            if (string.IsNullOrWhiteSpace(imo) || imo.Length != 7 || !imo.All(char.IsDigit))
                return false;

            int checkDigit = imo[^1] - '0';
            int sum = 0;
            for (int i = 0; i < 6; i++)
                sum += (imo[i] - '0') * (7 - i);

            return sum % 10 == checkDigit;
        }
    }
}
