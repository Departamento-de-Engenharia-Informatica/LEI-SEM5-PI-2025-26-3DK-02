using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Domain.VesselVisitNotifications;

namespace DDDSample1.Infrastructure.ShippingAgentRepresentativeConfiguration
{
    internal class ShippingAgentRepresentativeEntityTypeConfiguration : IEntityTypeConfiguration<ShippingAgentRepresentative>
    {
        public void Configure(EntityTypeBuilder<ShippingAgentRepresentative> builder)
        {
            // Table name
            builder.ToTable("Shipping_Agent_Representative");

            // Primary key
            builder.HasKey(p => p.Id);

            builder.Property(p => p.Id)
                .HasConversion(
                    id => id.Value,
                    value => new ShippingAgentRepresentativeId(value))
                .ValueGeneratedNever();

            // Property configurations
            builder.Property(p => p.CitizenId)
                .IsRequired();

            builder.HasIndex(p => p.CitizenId)
                .IsUnique();

            builder.Property(p => p.Name)
                .IsRequired()
                .HasMaxLength(100);

            builder.Property(p => p.Nationality)
                .IsRequired();
            
            builder.Property(p => p.Email)
                .IsRequired();

            builder.HasIndex(p => p.Email)
                .IsUnique();
        
            builder.Property(p => p.PhoneNumber)
                .IsRequired();

            builder.Property(p => p.Active)
                .HasColumnName("Active")
                .IsRequired();

            builder.Property(p => p.ShippingAgentId)
                .IsRequired(false);  // OPTIONAL - can be null

            builder.HasOne(p => p.ShippingAgent) 
                .WithMany()  
                .HasForeignKey(p => p.ShippingAgentId) 
                .OnDelete(DeleteBehavior.Restrict)  
                .IsRequired(false);  // OPTIONAL


        }
    }
}