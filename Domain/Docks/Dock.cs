using System;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.Docks
{
    public class Dock : Entity<DockId>, IAggregateRoot
    {
     
        public string Description { get;  private set; }
        public bool Active{ get;  private set; }
        public string Name { get; private set; }
        public string Location { get; private set; }
        public float Length { get; private set; }
        public float Depth { get; private set; }
        public float MaxDraft { get; private set; }
        public int STSCranes { get; private set; }

        private Dock()
        {
            this.Active = true;
        }

        public Dock(string name, string location,
        float lenght, float dephth,
        float maxDraft, int STSCranes)
        {
            this.Id = new DockId(Guid.NewGuid());
            this.Name = name;
            this.Location = location;
            this.Length = lenght;
            this.Depth = dephth;
            this.MaxDraft = maxDraft;
            this.STSCranes = STSCranes;
            this.Active = true;
        }

        public void Update(string name, string location,
        float lenght, float dephth,
        float maxDraft, int STSCranes)
        {
            if (!this.Active)
                throw new BusinessRuleValidationException("Inactive dock cannot be updated.");

            this.Name = name;
            this.Location = location;
            this.Length = lenght;
            this.Depth = dephth;
            this.MaxDraft = maxDraft;
            this.STSCranes = STSCranes;
        }
        
        public void MarkAsInative()
        {
            this.Active = false;
        }
    }
}