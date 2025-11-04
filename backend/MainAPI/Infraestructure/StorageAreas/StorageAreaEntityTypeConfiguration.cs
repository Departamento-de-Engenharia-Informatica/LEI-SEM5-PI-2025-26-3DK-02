using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.StorageArea;
using System;

namespace DDDSample1.Infrastructure.StorageAreas
{
    internal class StorageAreaEntityTypeConfiguration : IEntityTypeConfiguration<DDDSample1.Domain.StorageArea.StorageArea>
    {
        public void Configure(EntityTypeBuilder<DDDSample1.Domain.StorageArea.StorageArea> builder)
        {
            builder.ToTable("StorageAreas");

            builder.HasKey(sa => sa.Id);

            // Conversão entre StorageAreaId e Guid
            builder.Property(sa => sa.Id)
                   .HasConversion(
                       id => id.AsGuid(),
                       value => new StorageAreaId(value)
                   )
                   .IsRequired();

            // Code (único e obrigatório)
            builder.Property(sa => sa.Code)
                   .IsRequired()
                   .HasMaxLength(32);

            builder.HasIndex(sa => sa.Code)
                   .IsUnique();

            // Description
            builder.Property(sa => sa.Description)
                   .IsRequired()
                   .HasMaxLength(255);

            // Type (enum armazenado como string)
            builder.Property(sa => sa.Type)
                   .HasConversion<string>()
                   .IsRequired();

            // Capacities
            builder.Property(sa => sa.MaxCapacityTEU)
                   .IsRequired();

            builder.Property(sa => sa.CurrentOccupancyTEU)
                   .IsRequired();

            // Port scope flag
            builder.Property(sa => sa.PortScope)
                   .IsRequired();
            
            builder.Property(b => b.Location)
                   .IsRequired();

            // Active flag
            builder.Property(sa => sa.Active)
                   .IsRequired();

            // Relação com docks (Owned Entity)
            builder.OwnsMany(sa => sa.ServedDocks, sd =>
            {
                sd.WithOwner().HasForeignKey("StorageAreaId");
                sd.Property<Guid>("Id"); // chave técnica para a tabela
                sd.HasKey("Id");

                sd.Property(d => d.DockId)
                  .IsRequired();

                sd.Property(d => d.DistanceMeters)
                  .IsRequired();

                sd.ToTable("StorageAreaServedDocks");
            });
        }
    }
}
