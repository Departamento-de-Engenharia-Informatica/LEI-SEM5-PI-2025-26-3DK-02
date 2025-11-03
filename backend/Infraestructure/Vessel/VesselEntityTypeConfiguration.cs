using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Vessels;

namespace DDDSample1.Infrastructure.Vessel
{
    internal class VesselEntityTypeConfiguration : IEntityTypeConfiguration<DDDSample1.Domain.Vessels.Vessel>
    {
        public void Configure(EntityTypeBuilder<DDDSample1.Domain.Vessels.Vessel> builder)
        {
            builder.HasKey(b => b.Id);

            // Conversor para VesselId
           builder.Property(v => v.Id)
       .HasConversion(
            id => id.AsGuid(),
            value => new VesselId(value)
       );
            builder.Property<bool>("_active").HasColumnName("Active");

            // Aqui você pode adicionar outras propriedades e configurações
        }
    }
}
