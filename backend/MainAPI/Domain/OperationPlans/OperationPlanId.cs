using DDDSample1.Domain.Shared;
using System;

namespace DDDSample1.Domain.OperationPlans
{
    public class OperationPlanId : EntityId
    {
        public OperationPlanId(Guid value) : base(value)
        {
        }
    }
}
