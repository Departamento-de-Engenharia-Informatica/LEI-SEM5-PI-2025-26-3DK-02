using System;
using System.Collections.Generic;

namespace DDDSample1.Domain.VesselVisitNotifications
{
public class CargoManifest
{
    public Guid Id { get; private set; }
    public ManifestType Type { get; private set; }
    public List<Container> Containers { get; set; } = new List<Container>();
    public int TotalContainers { get; private set; }

        public CargoManifest(ManifestType type, List<Container> containers)
        {
            Id = Guid.NewGuid();
            Type = type;
            Containers = containers;
            TotalContainers = containers.Count;
        }
    
        protected CargoManifest()
        {
        }

    public void AddContainer(Container container)
    {
        Containers.Add(container);
        this.TotalContainers = Containers.Count;
    }
    public void RemoveContainer(Container container)
    {
        Containers.Remove(container);
        this.TotalContainers = Containers.Count;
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



