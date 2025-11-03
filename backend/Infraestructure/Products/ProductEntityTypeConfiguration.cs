using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Products;

namespace DDDSample1.Infrastructure.Products
{
    internal class ProductEntityTypeConfiguration : IEntityTypeConfiguration<Product>
    {
        public void Configure(EntityTypeBuilder<Product> builder)
        {
            builder.HasKey(b => b.Id);

            // Conversor para ProductId
            builder.Property(p => p.Id)
       .HasConversion(
            id => id.AsGuid(),
            value => new ProductId(value)
       );
            builder.Property<bool>("_active").HasColumnName("Active");

            // Aqui você pode adicionar outras propriedades e configurações
        }
    }
}
