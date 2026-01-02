using System;
using System.Linq;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Domain.Vessels
{
    public class Vessel : Entity<VesselId>, IAggregateRoot
    {
        public string IMO { get; private set; }  
        public string Name { get; private set; }
        public VesselType Type { get; private set; }
        public string OperatorName { get; private set; }
        public string Status { get; private set; } = "Waiting";
        private Vessel() { } // EF Core

     public Vessel(string imo, string name, VesselType type, string operatorName)
{
    if (!IsValidIMO(imo))
        throw new BusinessRuleValidationException("Invalid IMO number. Must be 7 digits with a valid check digit.");

    if (string.IsNullOrWhiteSpace(name))
        throw new BusinessRuleValidationException("Vessel name cannot be empty.");

    if (type == null)
        throw new BusinessRuleValidationException("Vessel type is required.");

    if (string.IsNullOrWhiteSpace(operatorName))
        throw new BusinessRuleValidationException("Operator name cannot be empty.");

    this.Id = new VesselId(Guid.NewGuid());
    IMO = imo;
    Name = name;
    Type = type;
    OperatorName = operatorName;
}
     public void Update(string name, VesselType type, string operatorName)
{
    // Validação das invariantes do agregado
    if (string.IsNullOrWhiteSpace(name))
        throw new BusinessRuleValidationException("Vessel name cannot be empty.");

    if (type == null)
        throw new BusinessRuleValidationException("Vessel type is required.");

    if (string.IsNullOrWhiteSpace(operatorName))
        throw new BusinessRuleValidationException("Operator name cannot be empty.");

    Name = name;
    Type = type;
    OperatorName = operatorName;
}

    // Permite atualizar o status do vessel de forma controlada
    public void UpdateStatus(string status)
    {
        if (string.IsNullOrWhiteSpace(status))
            throw new BusinessRuleValidationException("Status cannot be empty.");

        // Podemos adicionar validação de valores permitidos se necessário
        Status = status;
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