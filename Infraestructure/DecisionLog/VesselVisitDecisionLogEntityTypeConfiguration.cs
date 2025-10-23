using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.VesselVisitNotifications;
using System;



namespace DDDSample1.Infrastructure.VesselVisitNotifications
{
    internal class VesselVisitDecisionLogEntityTypeConfiguration : IEntityTypeConfiguration<VesselVisitDecisionLog>
    {
        public void Configure(EntityTypeBuilder<VesselVisitDecisionLog> builder)
        {
            builder.HasKey(b => b.Id);

            builder.Property(b => b.Id)
                .HasConversion(
                    id => id.AsGuid(),          // Para o banco de dados
                    value => new VesselVisitDecisionLogId(value) // Para a aplicação
                );

            builder.Property(d => d.OfficerId)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(d => d.Decision)
                .IsRequired()
                .HasMaxLength(20);

            builder.Property(d => d.Reason)
                .HasMaxLength(500);

            builder.Property(d => d.Timestamp)
                .IsRequired();
            
            builder.HasOne<VesselVisitNotification>()
                .WithMany(v => v.DecisionLogs)
                .HasForeignKey(dh => dh.VvnId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
