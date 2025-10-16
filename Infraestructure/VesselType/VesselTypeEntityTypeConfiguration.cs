using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselTypes;

namespace DDDSample1.Infrastructure.VesselTypes
{
    internal class VesselTypeEntityTypeConfiguration : IEntityTypeConfiguration<VesselType>
    {
        public void Configure(EntityTypeBuilder<VesselType> builder)
        {
            builder.HasKey(b => b.Id);

            // Conversor para VesselTypeId
           builder.Property(v => v.Id)
       .HasConversion(
            id => id.AsGuid(),
            value => new VesselTypeId(value)
       );
            builder.Property<bool>("_active").HasColumnName("Active");

            // Aqui você pode adicionar outras propriedades e configurações
        }
    }
}
