using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.ShippingAgentRepresentative;

namespace DDDSample1.Infrastructure.ShippingAgents
{
    internal class ShippingAgentEntityTypeConfiguration : IEntityTypeConfiguration<ShippingAgent>
    {
        public void Configure(EntityTypeBuilder<ShippingAgent> builder)
        {
            builder.ToTable("Shipping_Agent");
            builder.HasKey(b => b.Id);

            builder.Property(b => b.Id)
                   .HasConversion(
                        id => id.AsGuid(),
                        value => new ShippingAgentId(value)
                   );

            builder.Property(b => b.LegalName).IsRequired();
            builder.Property(b => b.AlternativeName);
            builder.Property(b => b.Address).IsRequired();
            builder.Property(b => b.TaxNumber).IsRequired();

            builder
                .HasMany(typeof(ShippingAgentRepresentative), "_representatives")
                .WithOne()
                .HasForeignKey("ShippingAgentId");

            builder.Property<bool>("_active").HasColumnName("Active");
        }
    }
}   