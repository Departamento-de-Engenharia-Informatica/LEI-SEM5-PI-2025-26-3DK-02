using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    internal class CargoManifestEntityTypeConfiguration : IEntityTypeConfiguration<CargoManifest>
    {
        public void Configure(EntityTypeBuilder<CargoManifest> builder)
        {
            builder.HasKey(b => b.Id);

            // Converte CargoManifestId <-> Guid para o banco
            builder.Property(b => b.Id)
                   .HasConversion(
                        id => id.AsGuid(),          // Para o banco de dados
                        value => new CargoManifestId(value) // Para a aplicação
                   );
        }
    }
}
