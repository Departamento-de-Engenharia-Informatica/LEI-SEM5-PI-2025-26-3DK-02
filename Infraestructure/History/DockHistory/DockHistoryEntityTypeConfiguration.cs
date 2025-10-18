using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Docks;
using System.Text.Json;
using System.Collections.Generic;
using System; // <- necessário para Guid

namespace DDDSample1.Infrastructure.Docks
{
    internal class DockHistoryEntityTypeConfiguration : IEntityTypeConfiguration<DockHistory>
    {
        public void Configure(EntityTypeBuilder<DockHistory> builder)
        {
            builder.HasKey(b => b.Id);

            builder.Property(b => b.Id)
                   .HasConversion(
                        id => id.AsGuid(),
                        value => new DockHistoryId(value)
                   );

            // Campos de string
            builder.Property(b => b.PreviousStr).HasMaxLength(200).IsRequired(false);
            builder.Property(b => b.CurrentStr).HasMaxLength(200).IsRequired(false);

            // Campos numéricos
            builder.Property(b => b.PreviousNum).IsRequired(false);
            builder.Property(b => b.CurrentNum).IsRequired(false);

            // Tipo de mudança
            builder.Property(b => b.ChangeType).IsRequired();

            // Listas de VesselType IDs convertidas para JSON
            builder.Property(b => b.PreviousVesselTypes)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, new JsonSerializerOptions()),
                    v => JsonSerializer.Deserialize<List<Guid>>(v, new JsonSerializerOptions())
                );

            builder.Property(b => b.CurrentVesselTypes)
                .HasConversion(
                    v => JsonSerializer.Serialize(v, new JsonSerializerOptions()),
                    v => JsonSerializer.Deserialize<List<Guid>>(v, new JsonSerializerOptions())
                );

            // Relação com Dock
            builder.HasOne<Dock>()
                   .WithMany(d => d.HistoryChange)
                   .HasForeignKey(dh => dh.DockId)
                   .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
