using System;

namespace DDDSample1.Domain.VesselVisitNotifications;

using System.Collections.Generic;
public class CargoManifest
{

    public ManifestType Type { get; private set; }
    public List<Container> Containers { get; private set; }
    public int TotalContainers { get; private set; }

    public CargoManifest(ManifestType type, List<Container> containers)
    {
        Type = type;
        Containers = containers;
        TotalContainers = containers.Count;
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
    public void changeType(ManifestType type)
    {
        Type = type;
    }
}

public enum ManifestType
{
    Loading,
    Unloading
}
