using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.VesselVisitNotifications
{
public class CargoManifest : Entity<CargoManifestId>, IAggregateRoot
{
    public ManifestType Type { get; private set; }
    public List<Container> Containers { get; private set; } = new List<Container>();
    public int TotalContainers { get; private set; }
    public VesselVisitNotification Vvn { get; private set; }
    public int ProcessingTime { get; private set; }

    public CargoManifest(ManifestType type, List<Container> containers, VesselVisitNotification vvn, int time)
    {
        this.Id = new CargoManifestId(Guid.NewGuid());
        this.Type = type;
        this.Containers = containers;
        this.TotalContainers = containers.Count;
        this.Vvn = vvn;
        this.ProcessingTime = time;
    }
    
    protected CargoManifest()
    {
    }

    public void AddContainer(Container container)
    {
        if (!Containers.Contains(container))
         {
            Containers.Add(container);
            container.AddCargoManifest(this);
            TotalContainers = Containers.Count;
        }
    }

    public void RemoveContainer(Container container)
    {
        if (Containers.Remove(container))
        {
            container.RemoveCargoManifest(this);
            TotalContainers = Containers.Count;
        }
    }
    public void ChangeType(ManifestType type)
    {
        Type = type;
    }
}

public enum ManifestType
{
    Loading,
    Unloading
}    
}



