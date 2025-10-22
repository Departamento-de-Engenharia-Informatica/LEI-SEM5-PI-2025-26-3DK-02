using System;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.PhysicalResources;

namespace DDDSample1.Infrastructure.PhysicalResources
{
    internal class PhysicalResourceEntityTypeConfiguration : IEntityTypeConfiguration<PhysicalResource>
    {
        public void Configure(EntityTypeBuilder<PhysicalResource> builder)
        {
            builder.HasKey(b => b.Id);

            // Converter PhysicalResourceId <-> Guid corretamente (sem recursão)
            builder.Property(b => b.Id)
                .HasConversion(
                    id => Guid.Parse(id.AsString()),    // domain → DB
                    value => new PhysicalResourceId(value) // DB → domain
                );

            builder.Property(b => b.Code).IsRequired().HasMaxLength(20);
            builder.HasIndex(b => b.Code).IsUnique();

            builder.Property(b => b.Description).IsRequired();
            builder.Property(b => b.OperationalCapacity).IsRequired();
            builder.Property(b => b.Active).IsRequired();
            builder.Property(b => b.Status).IsRequired();

            builder.Property(b => b.SetupTimeMinutes);
            builder.Property(b => b.AssignedAreaId);

            // Guardar qualificações como string separada por vírgulas
            builder.Property(b => b.RequiredQualifications)
                .HasConversion(
                    v => string.Join(",", v),
                    v => v.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
                );
        }
    }
}