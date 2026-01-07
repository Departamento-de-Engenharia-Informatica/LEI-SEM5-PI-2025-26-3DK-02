using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.Docks;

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
            
            builder.HasOne(b => b.AssignedDock)    // Tem uma Doca
                .WithMany()                     // Uma Doca pode ter muitos VVNs (mas não está mapeado no lado da Doca)
                .HasForeignKey(b => b.AssignedDockId) // <--- OBRIGA a usar o teu ID, evita o 'AssignedDockId1'
                .IsRequired(false);             // Permite ser null (importante para navios "Submitted" sem doca ainda)

            // --- CORREÇÃO AQUI ---
            builder.Property(b => b.AssignedDockId)
                .HasConversion(
                    // WRITING: Converte o objeto DockId para Guid (para a BD)
                    id => id.AsGuid(), 
                       
                    // READING: Converte o Guid da BD para string e cria o DockId
                    value => new DockId(value.ToString()) 
                );
            
            
            
            
        }
    }
}