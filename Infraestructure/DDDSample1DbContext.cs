using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.Categories;
using DDDSample1.Domain.Products;
using DDDSample1.Domain.Families;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Categories;
using DDDSample1.Infrastructure.Products;
using DDDSample1.Infrastructure.Families;
using DDDSample1.Infrastructure.VesselTypes;
using DDDSample1.Infrastructure.Vessel;
using DDDSample1.Infrastructure.Docks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Qualifications;
using DDDSample1.Infrastructure.VesselVisitNotifications;
using DDDSample1.Infrastructure.StorageAreas;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Infrastructure.ShippingAgentRepresentativeConfiguration;




using System.Collections.Generic;

namespace DDDSample1.Infrastructure
{
    public class DDDSample1DbContext : DbContext
    {
        public DbSet<Category> Categories { get; set; }

        public DbSet<Product> Products { get; set; }

        public DbSet<Family> Families { get; set; }
        public DbSet<VesselType> VesselTypes { get; set; }

        public DbSet<Dock> Docks { get; set; }

        public DbSet<DockHistory> DockHistory { get; set; }

        public DbSet<DDDSample1.Domain.StorageArea.StorageArea> StorageArea { get; set; }

        public DbSet<DDDSample1.Domain.Vessels.Vessel> Vessels { get; set; }
        public DbSet<VesselVisitNotification> VesselVisitNotifications { get; set; }

        public DbSet<DDDSample1.Domain.Qualifications.Qualification> Qualifications { get; set; }

        public DbSet<ShippingAgentRepresentative> ShippingAgentRepresentatives { get; set; }

        public DDDSample1DbContext(DbContextOptions options) : base(options)
        {

        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Ignorar os tipos de ID (são value objects, não entidades)
            modelBuilder.Ignore<DDDSample1.Domain.Categories.CategoryId>();
            modelBuilder.Ignore<DDDSample1.Domain.Families.FamilyId>();
            modelBuilder.Ignore<DDDSample1.Domain.Products.ProductId>();
            modelBuilder.Ignore<DDDSample1.Domain.VesselTypes.VesselTypeId>();
            modelBuilder.Ignore<DDDSample1.Domain.Vessels.VesselId>();
            modelBuilder.Ignore<DDDSample1.Domain.Docks.DockId>();
            modelBuilder.Ignore<DDDSample1.Domain.Docks.DockHistoryId>();
            modelBuilder.Ignore<DDDSample1.Domain.StorageArea.StorageAreaId>();
            modelBuilder.Ignore<DDDSample1.Domain.Qualifications.QualificationCode>();
            modelBuilder.Ignore<DDDSample1.Domain.VesselVisitNotifications.VesselVisitNotificationID>();
            modelBuilder.Ignore<DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentativeId>();

            // Configurações existentes
            modelBuilder.ApplyConfiguration(new CategoryEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ProductEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new FamilyEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselTypeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockHistoryEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new QualificationEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselVisitNotificationEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new StorageAreaEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentRepresentativeEntityTypeConfiguration());

            // Configuração da relação muitos-para-muitos
            modelBuilder.Entity<Dock>()
                .HasMany(d => d.VesselTypesId)
                .WithMany(v => v.AllowDocks)
                .UsingEntity<Dictionary<string, object>>(
                    "DockVesselType",
                    j => j.HasOne<VesselType>().WithMany().HasForeignKey("VesselTypeId"),
                    j => j.HasOne<Dock>().WithMany().HasForeignKey("DockId")
                );
        }

    }
}