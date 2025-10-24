using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Xunit;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.Shared;
using SARep = DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative;

namespace Tests.Domain.ShippingAgentTests
{
    // Repositório em memória para simular persistência de ShippingAgents
    public class InMemoryShippingAgentRepository : IShippingAgentRepository
    {
        private readonly List<ShippingAgent> _store = new();

        public void Add(ShippingAgent agent)
        {
            if (_store.Any(a => a.TaxNumber == agent.TaxNumber))
                throw new BusinessRuleValidationException("Duplicate Tax Number not allowed.");
            _store.Add(agent);
        }

        public Task<ShippingAgent> AddAsync(ShippingAgent agent)
        {
            Add(agent);
            return Task.FromResult(agent);
        }

        public void Remove(ShippingAgent agent)
        {
            _store.Remove(agent);
        }

        public Task RemoveAsync(ShippingAgent agent)
        {
            _store.Remove(agent);
            return Task.CompletedTask;
        }

        public ShippingAgent GetByTaxNumber(string taxNumber)
        {
            return _store.FirstOrDefault(a => a.TaxNumber == taxNumber);
        }

        public Task<ShippingAgent> GetByIdAsync(ShippingAgentId id)
        {
            var agent = _store.FirstOrDefault(a => a.Id == id);
            return Task.FromResult(agent);
        }

        public Task<List<ShippingAgent>> GetByIdsAsync(List<ShippingAgentId> ids)
        {
            var agents = _store.Where(a => ids.Contains(a.Id)).ToList();
            return Task.FromResult(agents);
        }

        public Task<List<ShippingAgent>> GetAllAsync()
        {
            return Task.FromResult(_store.ToList());
        }
    }



    public class ShippingAgentAggregateTests
    {
        [Fact]
        public void AddAndRetrieveShippingAgent_ShouldPersistInRepository()
        {
            var repo = new InMemoryShippingAgentRepository();

            var rep = new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", 912345678);
            var reps = new List<SARep> { rep };

            var agent = new ShippingAgent("Porto Shipping Ltd.", "PSL", "Rua das Docas 10, Porto", "PT123456789", reps);

            repo.Add(agent);
            var retrieved = repo.GetByTaxNumber("PT123456789");

            Assert.NotNull(retrieved);
            Assert.Equal("Porto Shipping Ltd.", retrieved.LegalName);
            Assert.Equal("PT123456789", retrieved.TaxNumber);
            Assert.Single(retrieved.Representatives);
        }

        [Fact]
        public void AddDuplicateTaxNumber_ShouldThrowBusinessRuleValidationException()
        {
            var repo = new InMemoryShippingAgentRepository();

            var rep = new SARep("12345678", "Maria Silva", "Portuguese", "maria@porto.pt", 912345678);
            var reps = new List<SARep> { rep };

            var agent1 = new ShippingAgent("Porto Shipping", "PSL", "Rua 1", "PT123456789", reps);
            var agent2 = new ShippingAgent("Lisboa Cargo", "LC", "Rua 2", "PT123456789", reps);

            repo.Add(agent1);
            Assert.Throws<BusinessRuleValidationException>(() => repo.Add(agent2));
        }

        [Fact]
        public async Task GetAllAsync_ShouldReturnAllAgents()
        {
            var repo = new InMemoryShippingAgentRepository();

            var rep = new SARep("98765432", "João Costa", "Portuguese", "joao@porto.pt", 911112222);
            var reps = new List<SARep> { rep };

            var agent1 = new ShippingAgent("Porto Shipping", "PSL", "Rua 1", "PT123456789", reps);
            var agent2 = new ShippingAgent("Lisboa Cargo", "LC", "Rua 2", "PT987654321", reps);

            await repo.AddAsync(agent1);
            await repo.AddAsync(agent2);

            var result = await repo.GetAllAsync();

            Assert.Equal(2, result.Count);
            Assert.Contains(result, a => a.LegalName == "Lisboa Cargo");
        }
    }
}
