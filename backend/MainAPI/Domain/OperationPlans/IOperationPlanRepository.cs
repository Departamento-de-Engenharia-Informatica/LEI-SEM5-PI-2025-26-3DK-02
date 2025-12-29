using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.OperationPlans
{
    public interface IOperationPlanRepository : IRepository<OperationPlan, OperationPlanId>
    {
        Task<List<OperationPlan>> FindByDateAsync(DateTime date);
        Task<OperationPlan> FindByVvnIdAsync(Guid vvnId);
    }
}
