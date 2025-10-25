using System;
using System.Collections.Generic;
using Xunit;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Tests.Domain
{
    public class DockTests
    {
        private VesselType CreateVesselType()
        {
            return new VesselType("Cargo", "Test", 200, 10, 20, 30);
        }

        [Fact]
        public void CreateDock_Success()
        {
            var vesselType = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vesselType });

            Assert.NotNull(dock);
            Assert.True(dock.Active);
            Assert.Equal("Dock A", dock.Name);
            Assert.Contains(vesselType, dock.VesselTypesId);
            Assert.Single(dock.HistoryChange);
            Assert.Equal(DockHistory.TypeChanges.AddDock, dock.HistoryChange[0].ChangeType);
        }

        [Fact]
        public void CreateDock_InvalidName_ThrowsException()
        {
            var vesselType = CreateVesselType();

            Assert.Throws<BusinessRuleValidationException>(() =>
                new Dock(null, "Lisboa", 500, 50, 10, 4, new List<VesselType> { vesselType }));
        }

        [Fact]
        public void UpdateName_Valid_UpdatesAndAddsHistory()
        {
            var vesselType = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vesselType });

            dock.UpdateName("Dock B");

            Assert.Equal("Dock B", dock.Name);
            Assert.Contains(dock.HistoryChange, h => h.ChangeType == DockHistory.TypeChanges.NameUpdated);
        }

        [Fact]
        public void UpdateName_WhenInactive_ThrowsException()
        {
            var vesselType = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vesselType });
            dock.ChangeStatus(); // torna inativo

            Assert.Throws<BusinessRuleValidationException>(() => dock.UpdateName("New Dock"));
        }

        [Fact]
        public void UpdateDimensions_AddsMultipleHistoryEntries()
        {
            var vesselType = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vesselType });

            dock.UpdateDimensions(600, 55, 12);

            Assert.Equal(600, dock.Length);
            Assert.Equal(55, dock.Depth);
            Assert.Equal(12, dock.MaxDraft);

            Assert.Contains(dock.HistoryChange, h => h.ChangeType == DockHistory.TypeChanges.LengthUpdated);
            Assert.Contains(dock.HistoryChange, h => h.ChangeType == DockHistory.TypeChanges.DepthUpdated);
            Assert.Contains(dock.HistoryChange, h => h.ChangeType == DockHistory.TypeChanges.MaxDraftUpdated);
        }

        [Fact]
        public void AddVesselType_Success_AddsToListAndHistory()
        {
            var vt1 = CreateVesselType();
            var vt2 = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vt1 });

            dock.AddVesselType(vt2);

            Assert.Contains(vt2, dock.VesselTypesId);
            Assert.Contains(dock.HistoryChange, h => h.ChangeType == DockHistory.TypeChanges.VesselTypesUpdated);
        }

        [Fact]
        public void AddVesselType_AlreadyExists_ThrowsException()
        {
            var vt = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vt });

            Assert.Throws<BusinessRuleValidationException>(() => dock.AddVesselType(vt));
        }

        [Fact]
        public void RemoveVesselType_RemovesAndLogsHistory()
        {
            var vt = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vt });

            dock.RemoveVesselType(vt);

            Assert.DoesNotContain(vt, dock.VesselTypesId);
            Assert.Contains(dock.HistoryChange, h => h.ChangeType == DockHistory.TypeChanges.VesselTypesUpdated);
        }

        [Fact]
        public void ChangeStatus_TogglesActiveState()
        {
            var vt = CreateVesselType();
            var dock = new Dock("Dock A", "Lisboa", 500, 50, 10, 4, new List<VesselType> { vt });

            dock.ChangeStatus();
            Assert.False(dock.Active);

            dock.ChangeStatus();
            Assert.True(dock.Active);
        }
    }
}
