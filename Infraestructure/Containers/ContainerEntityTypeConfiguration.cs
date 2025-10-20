using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    internal class ContainerEntityTypeConfiguration : IEntityTypeConfiguration<Container>
    {
        public void Configure(EntityTypeBuilder<Container> builder)
        {
           builder.HasKey(b => b.Id);

            // Converte ContainerId <-> String para o banco
            builder.Property(b => b.Id)
            .HasConversion(
                    id => id.AsString(),       // Para o banco de dados (string ISO 6346)
                    value => new ContainerId(value)  // Para a aplicação
            );

        }
    }
}