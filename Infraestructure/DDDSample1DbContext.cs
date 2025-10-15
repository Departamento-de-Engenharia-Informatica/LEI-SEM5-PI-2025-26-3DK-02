using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.Categories;
using DDDSample1.Domain.Products;
using DDDSample1.Domain.Families;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.Categories;
using DDDSample1.Infrastructure.Products;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Infrastructure.Docks;
using DDDSample1.Infrastructure.VesselVisitNotifications;
using DDDSample1.Domain.Vessels;


namespace DDDSample1.Infrastructure
{
    public class DDDSample1DbContext : DbContext
    {
        public DbSet<Category> Categories { get; set; }

        public DbSet<Product> Products { get; set; }

        public DbSet<Family> Families { get; set; }
        public DbSet<VesselType> VesselTypes { get; set; }
        public DbSet<Domain.ShippingAgentRepresentative.ShippingAgentRepresentative> ShippingAgentRepresentatives { get; set; }
        public DbSet<Dock> Docks { get; set; }
        public DbSet<VesselVisitNotification> VesselVisitNotifications { get; set; }

        public DbSet<Vessel> Vessels { get; set; }

        public DDDSample1DbContext(DbContextOptions options) : base(options)
        {

        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.ApplyConfiguration(new CategoryEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ProductEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new FamilyEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new DockEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselVisitNotificationEntityTypeConfiguration());
             modelBuilder.Entity<Vessel>().HasKey(v => v.Id); // BaseRepository precisa do Id
            modelBuilder.Entity<VesselType>().HasKey(t => t.Id);
        }
    }
}