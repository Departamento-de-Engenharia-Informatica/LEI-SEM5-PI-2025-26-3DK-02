using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Categories;

namespace DDDSample1.Infrastructure.Categories
{
    internal class CategoryEntityTypeConfiguration : IEntityTypeConfiguration<Category>
    {
        public void Configure(EntityTypeBuilder<Category> builder)
        {
            builder.HasKey(b => b.Id);

            // Converte CategoryId <-> Guid para o banco
            builder.Property(b => b.Id)
                   .HasConversion(
                        id => id.AsGuid(),          // Para o banco de dados
                        value => new CategoryId(value) // Para a aplicação
                   );

            // Outras propriedades
            builder.Property<bool>("_active").HasColumnName("Active");
        }
    }
}
