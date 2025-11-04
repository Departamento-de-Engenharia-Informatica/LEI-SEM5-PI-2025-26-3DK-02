using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    internal class PersonInfoEntityTypeConfiguration : IEntityTypeConfiguration<PersonInfo>
    {
        public void Configure(EntityTypeBuilder<PersonInfo> builder)
        {
           builder.HasKey(b => b.Id);

            // Converte PersonInfoId <-> Guid para o banco
            builder.Property(p => p.Id)
                .HasConversion(
                    id => id.AsString(),          // Para o banco (string NIF)
                    value => new PersonInfoId(value) // Para a aplicação
                );
        }
    }
}