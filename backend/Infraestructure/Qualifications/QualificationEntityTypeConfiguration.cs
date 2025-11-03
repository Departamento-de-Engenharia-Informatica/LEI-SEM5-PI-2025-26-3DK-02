using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Qualifications;

namespace DDDSample1.Infrastructure.Qualifications
{
    internal class QualificationEntityTypeConfiguration : IEntityTypeConfiguration<Qualification>
    {
        public void Configure(EntityTypeBuilder<Qualification> builder)
        {
            builder.HasKey(b => b.Id);

            
           builder.Property(v => v.Id)
       .HasConversion(
            id => id.AsGuid(),
            value => new QualificationCode(value)
       );
            builder.Property<bool>("_active").HasColumnName("Active");

           
        }
    }
}