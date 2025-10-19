using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    internal class VesselVisitNotificationEntityTypeConfiguration : IEntityTypeConfiguration<VesselVisitNotification>
    {
        public void Configure(EntityTypeBuilder<VesselVisitNotification> builder)
        {
           builder.HasKey(b => b.Id);

            // Converte CategoryId <-> Guid para o banco
            builder.Property(b => b.Id)
                   .HasConversion(
                        id => id.AsGuid(),          // Para o banco de dados
                        value => new VesselVisitNotificationID(value) // Para a aplicação
                   );
        }
    }
}