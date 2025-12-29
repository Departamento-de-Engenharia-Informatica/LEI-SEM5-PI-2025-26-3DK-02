using Microsoft.EntityFrameworkCore;
using DDDSample1.Domain.Categories;
using DDDSample1.Domain.Products;
using DDDSample1.Domain.Families;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Domain.Vessels;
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
using DDDSample1.Domain.OperatingStaff;
using DDDSample1.Infrastructure.OperatingStaff;
using DDDSample1.Infrastructure.ShippingAgentRepresentativeConfiguration;
using DDDSample1.Domain.PhysicalResources;
using DDDSample1.Infrastructure.PhysicalResources;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Infrastructure.ShippingAgents;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Domain.Authentication;

using System.Collections.Generic;
using System.Linq;
using System;
using DDDSample1.Infrastructure.Authentication;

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
        public DbSet<DDDSample1.Domain.OperationPlans.OperationPlan> OperationPlans { get; set; }

        public DbSet<DDDSample1.Domain.Qualifications.Qualification> Qualifications { get; set; }
        public DbSet<CargoManifest> CargoManifests { get; set; }
        public DbSet<Container> Containers { get; set; }
        public DbSet<PersonInfo> PersonInfos { get; set; }

        public DbSet<DDDSample1.Domain.OperatingStaff.OperatingStaff> OperatingStaff { get; set; }

        public DbSet<DDDSample1.Domain.PhysicalResources.PhysicalResource> PhysicalResources { get; set; }
        public DbSet<DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentative> ShippingAgentRepresentatives { get; set; }
        public DbSet<DDDSample1.Domain.PhysicalResources.PhysicalResource> PhysicalResource { get; set; }

        public DbSet<VesselVisitDecisionLog> VesselVisitDecisionLogs { get; set; }

        public DbSet<DDDSample1.Domain.ShippingAgents.ShippingAgent> ShippingAgents { get; set; }
        
        public DbSet<AppUser> Users { get; set; }

        public DDDSample1DbContext(DbContextOptions options) : base(options)
        {

        }



        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Ignorar os tipos de ID (são value objects, não entidades)
            modelBuilder.Ignore<CategoryId>();
            modelBuilder.Ignore<FamilyId>();
            modelBuilder.Ignore<ProductId>();
            modelBuilder.Ignore<VesselTypeId>();
            modelBuilder.Ignore<DDDSample1.Domain.Vessels.VesselId>();
            modelBuilder.Ignore<DockId>();
            modelBuilder.Ignore<DockHistoryId>();
            modelBuilder.Ignore<Domain.StorageArea.StorageAreaId>();
            modelBuilder.Ignore<DDDSample1.Domain.Qualifications.QualificationCode>();
            modelBuilder.Ignore<DDDSample1.Domain.VesselVisitNotifications.VesselVisitNotificationID>();
            modelBuilder.Ignore<DDDSample1.Domain.VesselVisitNotifications.CargoManifestId>();
            modelBuilder.Ignore<DDDSample1.Domain.VesselVisitNotifications.ContainerId>();
            modelBuilder.Ignore<DDDSample1.Domain.VesselVisitNotifications.PersonInfoId>();
            modelBuilder.Ignore<DDDSample1.Domain.OperatingStaff.OperatingStaffId>();
            modelBuilder.Ignore<DDDSample1.Domain.ShippingAgentRepresentative.ShippingAgentRepresentativeId>();
            modelBuilder.Ignore<DDDSample1.Domain.PhysicalResources.PhysicalResourceId>();
            modelBuilder.Ignore<VesselVisitDecisionLogId>();
            modelBuilder.Ignore<DDDSample1.Domain.ShippingAgents.ShippingAgentId>();
            modelBuilder.Ignore<AppUserId>();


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
            modelBuilder.ApplyConfiguration(new CargoManifestEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ContainerEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new PersonInfoEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentRepresentativeEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new OperatingStaffEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new PhysicalResourceEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new VesselVisitDecisionLogEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new ShippingAgentEntityTypeConfiguration());
            modelBuilder.ApplyConfiguration(new AppUserEntityTypeConfiguration());

            // OperationPlan config: simple mapping (table name OperationPlans)
            modelBuilder.Entity<DDDSample1.Domain.OperationPlans.OperationPlan>(b =>
            {
                b.ToTable("OperationPlans");
                b.HasKey(op => op.Id);
                b.Property<Guid>("VvnId");
                b.Property<string>("PlanData");
                b.Property<DateTime>("CreatedAt");
                b.Property<string>("CreatedBy");
                b.Property<string>("AlgorithmUsed");
                b.Property<int>("Version");
            });

            modelBuilder.Entity<VesselVisitNotification>()
                .Property(v => v.SecurityMembers)
                .HasConversion(
                    v => string.Join(';', v),
                    v => v.Split(';', StringSplitOptions.RemoveEmptyEntries).ToList()
                );

            // Configuração da relação muitos-para-muitos
            modelBuilder.Entity<Dock>()
                .HasMany(d => d.VesselTypesId)
                .WithMany(v => v.AllowDocks)
                .UsingEntity<Dictionary<string, object>>(
                    "DockVesselType",
                    j => j.HasOne<VesselType>().WithMany().HasForeignKey("VesselTypeId"),
                    j => j.HasOne<Dock>().WithMany().HasForeignKey("DockId").OnDelete(DeleteBehavior.Cascade)
                );

            modelBuilder.Entity<CargoManifest>()
                .HasMany(cm => cm.Containers)
                .WithMany(c => c.CmAtributed)
                .UsingEntity<Dictionary<string, object>>(
                    "CargoManifestContainer",
                    j => j.HasOne<Container>().WithMany().HasForeignKey("ContainerId"),
                    j => j.HasOne<CargoManifest>().WithMany().HasForeignKey("CargoManifestId").OnDelete(DeleteBehavior.Cascade)
                );
            modelBuilder.Entity<VesselVisitNotification>()
                .HasMany(v => v.CrewMembers)
                .WithMany(p => p.CrewAssociated)
                .UsingEntity<Dictionary<string, object>>(
                    "VesselVisitNotificationPersonInfo",
                    j => j.HasOne<PersonInfo>().WithMany().HasForeignKey("PersonInfoId"),
                    j => j.HasOne<VesselVisitNotification>().WithMany().HasForeignKey("VesselVisitNotificationId").OnDelete(DeleteBehavior.Cascade)
                );

            modelBuilder.Entity<VesselVisitNotification>()
                .HasMany(vvn => vvn.vessels)
                .WithOne()
                .HasForeignKey("VesselVisitNotificationId") // cria FK na tabela Vessel
                .OnDelete(DeleteBehavior.Cascade);


                modelBuilder.Entity<VesselVisitNotification>()
                    .Property(v => v.RepresentativeId)
                    .HasColumnName("RepresentativeId1")
                    .HasConversion(
                        vo => vo != null ? vo.AsGuid().ToString() : null,        // VO -> DB
                        db => !string.IsNullOrEmpty(db)
                              ? new ShippingAgentRepresentativeId(Guid.Parse(db)): null);
                
                modelBuilder.Entity<VesselVisitNotification>()
                    .HasMany(vvn => vvn.CargoManifests)
                    .WithOne(cm => cm.Vvn)
                    .HasForeignKey("VvnId") 
                    .OnDelete(DeleteBehavior.Cascade);


        }

        

    }
    
}