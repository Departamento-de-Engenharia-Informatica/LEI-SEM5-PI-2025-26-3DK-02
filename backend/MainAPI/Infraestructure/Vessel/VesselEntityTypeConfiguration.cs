using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Vessels;

namespace DDDSample1.Infrastructure.Vessel
{
    internal class VesselEntityTypeConfiguration : IEntityTypeConfiguration<DDDSample1.Domain.Vessels.Vessel>
    {
        public void Configure(EntityTypeBuilder<DDDSample1.Domain.Vessels.Vessel> builder)
        {
            builder.HasKey(b => b.Id);

            // Conversor para VesselId
           builder.Property(v => v.Id)
       .HasConversion(
            id => id.AsGuid(),
            value => new VesselId(value)
       );
            builder.Property<bool>("_active").HasColumnName("Active");

            // Mapear propriedades simples para colunas da tabela
            builder.Property(v => v.IMO).HasColumnName("IMO").IsRequired();
            builder.Property(v => v.Name).HasColumnName("Name").IsRequired();
            builder.Property(v => v.OperatorName).HasColumnName("OperatorName");

            // Garantir que a propriedade Status é mapeada para a coluna 'Status'
            builder.Property(v => v.Status).HasColumnName("Status");

            // Relação para VesselType (FK VesselTypeId)
            builder.HasOne(v => v.Type)
                   .WithMany()
                   .HasForeignKey("TypeId")
                   .OnDelete(DeleteBehavior.Restrict);

            // Opcional: nome da tabela explícito (se necessário no esquema existente)
            builder.ToTable("Vessels");

            // Aqui você pode adicionar outras propriedades e configurações
        }
    }
}
