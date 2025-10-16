using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Families;

namespace DDDSample1.Infrastructure.Families
{
    internal class FamilyEntityTypeConfiguration : IEntityTypeConfiguration<Family>
    {
        public void Configure(EntityTypeBuilder<Family> builder)
        {
            builder.HasKey(f => f.Id);

            // Configura o FamilyId para ser armazenado como Guid no banco
            builder.Property(f => f.Id)
       .HasConversion(
            id => id.AsGuid(),
            value => new FamilyId(value)
       );
            builder.Property<bool>("_active").HasColumnName("Active");

            // Aqui você pode adicionar outras propriedades e configurações
        }
    }
}
