using System;
using System.Collections.Generic;
using DDDSample1.Domain.Shared;

namespace DDDSample1.Domain.OperatingStaff
{
    public class OperatingStaff : Entity<OperatingStaffId>, IAggregateRoot
    {
        public string MechanographicNumber { get; private set; }
        public string ShortName { get; private set; }
        public string Email { get; private set; }
        public string Phone { get; private set; }
        public List<string> Qualifications { get; private set; } = new();
        public string OperationalWindow { get; private set; }  // e.g., "08:00-16:00"
        public string Status { get; private set; }              // "Available", "Unavailable"
        public bool Active { get; private set; }

        private OperatingStaff() { }

        public OperatingStaff(string mechanographicNumber, string shortName, string email, string phone,
                              List<string> qualifications, string operationalWindow, string status = "Available")
        {
            Id = new OperatingStaffId(Guid.NewGuid());
            MechanographicNumber = mechanographicNumber;
            ShortName = shortName;
            Email = email;
            Phone = phone;
            Qualifications = qualifications ?? new List<string>();
            OperationalWindow = operationalWindow;
            Status = status;
            Active = true;
        }

        public void UpdateInfo(string shortName, string email, string phone,
                               List<string> qualifications, string operationalWindow, string status)
        {
            if (!Active)
                throw new BusinessRuleValidationException("Cannot update an inactive staff member.");

            ShortName = shortName;
            Email = email;
            Phone = phone;
            Qualifications = qualifications ?? Qualifications;
            OperationalWindow = operationalWindow;
            Status = status;
        }

        public void Deactivate() => Active = false;
        public void Reactivate() => Active = true;
    }
}
