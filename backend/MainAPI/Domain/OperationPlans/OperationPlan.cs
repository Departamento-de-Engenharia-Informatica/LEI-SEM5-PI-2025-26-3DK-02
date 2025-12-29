using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.OperationPlans
{
    public class OperationPlan : Entity<OperationPlanId>, IAggregateRoot
    {
        public Guid VvnId { get; private set; }
        public string PlanData { get; private set; } // JSON or serialized plan
        public DateTime CreatedAt { get; private set; }
        public string CreatedBy { get; private set; }
        public string AlgorithmUsed { get; private set; }
        public int Version { get; private set; }

        public OperationPlan(Guid vvnId, string planData, string createdBy, string algorithmUsed)
        {
            Id = new OperationPlanId(Guid.NewGuid());
            VvnId = vvnId;
            PlanData = planData;
            CreatedAt = DateTime.UtcNow;
            CreatedBy = createdBy;
            AlgorithmUsed = algorithmUsed;
            Version = 1;
        }

        // EF Core ctor
        protected OperationPlan() { }

        public void UpdatePlan(string planData, string createdBy, string algorithmUsed)
        {
            PlanData = planData;
            CreatedAt = DateTime.UtcNow;
            CreatedBy = createdBy;
            AlgorithmUsed = algorithmUsed;
            Version += 1;
        }
    }
}
