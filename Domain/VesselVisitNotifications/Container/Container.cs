using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using System.ComponentModel.DataAnnotations;
using DDDSample1.Domain.Shared;


namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class Container : Entity<ContainerId>, IAggregateRoot
    {
        public CargoType CargoType { get; private set; }
        public string Contents { get; private set; }
        public int Bay { get; private set; }
        public int Row { get; private set; }
        public int Tier { get; private set; }
        public List<CargoManifest> CmAtributed{ get; private set; }

        public Container(string containerId, CargoType cargoType, string contents, int bay, int row, int tier)
        {
            this.Id = new ContainerId(containerId);
            this.CargoType = cargoType;
            this.Contents = contents;
            this.Bay = bay;
            this.Row = row;
            this.Tier = tier;
        }
        protected Container()
        {
        }

        public void UpdateLocation(int bay, int row, int tier)
        {
            Bay = bay;
            Row = row;
            Tier = tier;
        }

        public void UpdateContents(string contents)
        {
            Contents = contents;
        }

        public void UpdateCargoType(CargoType cargoType)
        {
            CargoType = cargoType;
        }
        public void AddCargoManifest(CargoManifest cm)
        {
            if (!CmAtributed.Contains(cm))
                CmAtributed.Add(cm);
        }

        public void RemoveCargoManifest(CargoManifest cm)
        {
            CmAtributed.Remove(cm);
        }

    }

    public enum CargoType
    {
        General,
        Reefer,
        Electronics,
        HAZMAT,
        Oversized
    }
    
}


