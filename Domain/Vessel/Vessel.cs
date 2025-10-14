using System;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Domain.Vessels
{
    public class Vessel : Entity<VesselIMO>, IAggregateRoot
    {
        public string Name { get; private set; }
        public VesselType Type { get; private set; }
        public string OperatorName { get; private set; }

                private Vessel() { }

        
        public Vessel(string imo, string name, VesselType type, string operatorName)
        {
            IMO=imo
            Id = new VesselIMO(Guild.newGuild());
            Name = name 
            Type = type 
            OperatorName = operatorName;
        }
    }
}


