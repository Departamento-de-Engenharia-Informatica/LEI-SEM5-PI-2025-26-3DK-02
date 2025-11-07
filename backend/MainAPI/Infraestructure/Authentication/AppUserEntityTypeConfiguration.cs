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
        }
    }
}