using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.OperatingStaff;
using System;
using System.Linq;

namespace DDDSample1.Infrastructure.OperatingStaff
{
    internal class OperatingStaffEntityTypeConfiguration : IEntityTypeConfiguration<DDDSample1.Domain.OperatingStaff.OperatingStaff>
    {
        public void Configure(EntityTypeBuilder<DDDSample1.Domain.OperatingStaff.OperatingStaff> builder)
        {
            builder.HasKey(b => b.Id);

            // Conversão do Value Object para Guid
            builder.Property(b => b.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new OperatingStaffId(value)
                );

            builder.Property(b => b.MechanographicNumber).IsRequired().HasMaxLength(20);
            builder.HasIndex(b => b.MechanographicNumber).IsUnique();
            builder.Property(b => b.ShortName).IsRequired();
            builder.Property(b => b.Email).IsRequired();
            builder.Property(b => b.Phone).IsRequired();
            builder.Property(b => b.OperationalWindow);
            builder.Property(b => b.Status);
            builder.Property(b => b.Active);

            builder.Property(b => b.Qualifications)
                .HasConversion(
                    q => string.Join(",", q),
                    q => q.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
                );
        }
    }
}