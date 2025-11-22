using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Infrastructure.Authentication
{
    internal class AppUserEntityTypeConfiguration : IEntityTypeConfiguration<AppUser>
    {
        public void Configure(EntityTypeBuilder<AppUser> builder)
        {
           builder.HasKey(b => b.Id);

            builder.Property(p => p.Id)
                .HasConversion(
                    id => id.AsString(),          // Para o banco (string email)
                    value => new AppUserId(value) // Para a aplicação
                );

            // Configure nullable properties to handle NULL values from database
            builder.Property(p => p.Name).IsRequired(false);
            builder.Property(p => p.Foto).IsRequired(false);
            builder.Property(p => p.RefreshToken).IsRequired(false);
            builder.Property(p => p.status).IsRequired(false);
            builder.Property(p => p.ActivationTokenHash).IsRequired(false);
        }
    }
}