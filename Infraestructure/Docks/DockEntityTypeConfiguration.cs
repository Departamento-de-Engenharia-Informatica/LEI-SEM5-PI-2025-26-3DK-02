using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Infrastructure.Docks
{
    internal class DockEntityTypeConfiguration : IEntityTypeConfiguration<Dock>
    {
        public void Configure(EntityTypeBuilder<Dock> builder)
        {
            builder.HasKey(d => d.Id);

            builder.Property(d => d.Id)
                .HasConversion(
                    id => id.AsGuid(),
                    value => new DockId(value)
                );

            builder.Property(d => d.Active).HasColumnName("Active");
        }

    }
}