using System.Collections.Generic;

namespace DDDSample1.Domain.OperatingStaff
{
    public class CreatingOperatingStaffDto
    {
        public string MechanographicNumber { get; set; }
        public string ShortName { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public List<string> Qualifications { get; set; }
        public string OperationalWindow { get; set; }
    }
}
