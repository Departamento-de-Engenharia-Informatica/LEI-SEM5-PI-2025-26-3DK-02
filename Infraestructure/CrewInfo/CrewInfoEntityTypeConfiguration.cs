using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    internal class CrewInfoEntityTypeConfiguration : IEntityTypeConfiguration<CrewInfo>
    {
        public void Configure(EntityTypeBuilder<CrewInfo> builder)
        {
           builder.HasKey(b => b.Id);

            // Converte CrewInfoId <-> Guid para o banco
            builder.Property(b => b.Id)
                   .HasConversion(
                        id => id.AsGuid(),          // Para o banco de dados
                        value => new CrewInfoId(value) // Para a aplicação
                   );
        }
    }
}