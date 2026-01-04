using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using DDDSample1.Domain.DataRights;
using DDDSample1.Domain.Authentication;

namespace DDDSample1.Infrastructure.DataRights
{
    internal class UserDataRequestEntityTypeConfiguration : IEntityTypeConfiguration<UserDataRequest>
    {
        public void Configure(EntityTypeBuilder<UserDataRequest> builder)
        {
            // 1. Chave Primária
            builder.HasKey(b => b.Id);

            // 2. Conversão do UserDataRequestId (Guid)
            builder.Property(p => p.Id)
                .HasConversion(
                    id => id.AsGuid(),          
                    value => new UserDataRequestId(value)
                );

            // 3. Conversão do UserEmail (AppUserId - String)
            builder.Property(p => p.UserEmail)
                .HasConversion(
                    id => id.AsString(),
                    value => new AppUserId(value)
                )
                .IsRequired();

            // 4. Outras propriedades
            builder.Property(p => p.RequestType)
                .HasConversion<string>() 
                .IsRequired();

            builder.Property(p => p.RequestedAt)
                .IsRequired();
        }
    }
}