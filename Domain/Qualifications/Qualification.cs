using System;
using System.Linq;
using DDDSample1.Domain.Shared;


namespace DDDSample1.Domain.Qualifications
{
    public class Qualification : Entity<QualificationCode>, IAggregateRoot
    {
        public string Name { get; private set; }
      
        public bool Active { get; private set; }
        private Qualification() { }

        public Qualification(string name)
        {
            Id = new QualificationCode(Guid.NewGuid());
            Name = name;
          
            Active = true;
        }

        public void Update(string name)
        {
            if (!Active)
                throw new BusinessRuleValidationException("Inactive qualification cannot be updated.");

            Name = name;
           
        }

        public void MarkAsInactive()
        {
            Active = false;
        }
    }
}