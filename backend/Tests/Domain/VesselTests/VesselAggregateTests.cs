using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Shared;

namespace Tests.Domain.VesselTests
{
   
    public class InMemoryVesselRepository : IVesselRepository
    {
        private readonly List<Vessel> _store = new();

        public void Add(Vessel vessel)
        {
            if (_store.Any(v => v.IMO == vessel.IMO))
                throw new BusinessRuleValidationException("Duplicate IMO not allowed.");
            _store.Add(vessel);
        }

        public Task<Vessel> AddAsync(Vessel vessel)
        {
            Add(vessel);
            return Task.FromResult(vessel);
        }

        public void Remove(Vessel vessel)
        {
            _store.Remove(vessel);
        }

        public Task RemoveAsync(Vessel vessel)
        {
            Remove(vessel);
            return Task.CompletedTask;
        }

        public Vessel GetByIMO(string imo)
        {
            return _store.FirstOrDefault(v => v.IMO == imo);
        }

        public Task<Vessel> GetByIMOAsync(VesselId id)
        {
            var vessel = _store.FirstOrDefault(v => v.Id == id);
            return Task.FromResult(vessel);
        }

        public Task<Vessel> GetByIdAsync(VesselId id)
        {
            var vessel = _store.FirstOrDefault(v => v.Id == id);
            return Task.FromResult(vessel);
        }

        public Task<List<Vessel>> GetByIdsAsync(List<VesselId> ids)
        {
            var vessels = _store.Where(v => ids.Contains(v.Id)).ToList();
            return Task.FromResult(vessels);
        }

        public Task<List<Vessel>> GetAllAsync()
        {
            return Task.FromResult(_store.ToList());
        }

        public Task<List<Vessel>> GetByNameOrOperatorAsync(string filter)
        {
            var vessels = _store.Where(v => v.Name.Contains(filter) || v.OperatorName.Contains(filter)).ToList();
            return Task.FromResult(vessels);
        }
    }

    public class VesselAggregateTests
    {
        [Fact]
        public void AddAndRetrieveVessel_ShouldPersistInRepository()
        {
            var repo = new InMemoryVesselRepository();
            var type = new VesselType("Cargo", "Generic cargo ship", 30000, 20, 10, 8);
            
            var vessel = new Vessel("1234567", "Poseidon", type, "Global Shipping");

            repo.Add(vessel);
            var retrieved = repo.GetByIMO("1234567");

            Assert.NotNull(retrieved);
            Assert.Equal("Poseidon", retrieved.Name);
            Assert.Equal("Global Shipping", retrieved.OperatorName);
            Assert.Equal(type, retrieved.Type);
        }

        [Fact]
        public void AddDuplicateIMO_ShouldThrowBusinessRuleValidationException()
        {
            var repo = new InMemoryVesselRepository();
            var type = new VesselType("Cargo", "Generic cargo ship", 30000, 20, 10, 8);
            
            var vessel1 = new Vessel("7654329", "Neptune", type, "OceanX");
            var vessel2 = new Vessel("7654329", "Neptune II", type, "OceanX");

            repo.Add(vessel1);
            Assert.Throws<BusinessRuleValidationException>(() => repo.Add(vessel2));
        }

        [Fact]
        public void UpdateVesselFromRepository_ShouldPersistChanges()
        {
            var repo = new InMemoryVesselRepository();
            var type = new VesselType("Bulk Carrier", "Carries solid cargo", 40000, 25, 12, 10);
       
            var vessel = new Vessel("2345674", "Atlantic Star", type, "Blue Ocean Ltd.");
            repo.Add(vessel);

            var newType = new VesselType("Tanker", "Carries liquids", 50000, 30, 15, 12);
            var newName = "Atlantic Star II";
            var newOperator = "New Operator Ltd.";

            var retrieved = repo.GetByIMO("2345674");
            retrieved.Update(newName, newType, newOperator);

            Assert.Equal(newName, retrieved.Name);
            Assert.Equal(newType, retrieved.Type);
            Assert.Equal(newOperator, retrieved.OperatorName);
        }

        [Fact]
        public void UpdateVessel_WithInvalidData_ShouldThrowBusinessRuleValidationException()
        {
            var repo = new InMemoryVesselRepository();
            var type = new VesselType("Bulk Carrier", "Carries solid cargo", 40000, 25, 12, 10);
            
            var vessel = new Vessel("3141594", "Atlantic Star", type, "Blue Ocean Ltd.");
            repo.Add(vessel);

            var retrieved = repo.GetByIMO("3141594");

            Assert.Throws<BusinessRuleValidationException>(() =>
                retrieved.Update("", type, "Blue Ocean Ltd."));

            Assert.Throws<BusinessRuleValidationException>(() =>
                retrieved.Update("Atlantic Star", null, "Blue Ocean Ltd."));

            Assert.Throws<BusinessRuleValidationException>(() =>
                retrieved.Update("Atlantic Star", type, ""));
        }
    }
}
