using System;

namespace DDDSample1.Domain.Qualifications
{
    public class QualificationDto
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public bool Active { get; set; }
    }

    public class CreatingQualificationDto
    {
        public string Name { get; set; }
    }
}