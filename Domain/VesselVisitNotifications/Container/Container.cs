using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using System.ComponentModel.DataAnnotations;


namespace DDDSample1.Domain.VesselVisitNotifications
{
    public class Container
    {
        [Key]
        public string ContainerId { get; private set; }
        public CargoType CargoType { get; private set; }
        public string Contents { get; private set; }
        public int Bay { get; private set; }
        public int Row { get; private set; }
        public int Tier { get; private set; }

        public Container(string containerId, CargoType cargoType, string contents, int bay, int row, int tier)
        {
            if (!IsValidISO6346(containerId))
                throw new ArgumentException("ContainerId invalid according to ISO 6346:2022");

            ContainerId = containerId;
            CargoType = cargoType;
            Contents = contents;
            Bay = bay;
            Row = row;
            Tier = tier;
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

        private bool IsValidISO6346(string id)
        {
            var regex = new Regex(@"^[A-Z]{4}\d{6}\d$");
            return regex.IsMatch(id);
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


