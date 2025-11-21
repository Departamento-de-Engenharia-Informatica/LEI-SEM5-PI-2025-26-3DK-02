using DDDSample1.Domain.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using DDDSample1.Infrastructure;
using DDDSample1.Infrastructure.Categories;
using DDDSample1.Infrastructure.Products;
using DDDSample1.Infrastructure.Families;
using DDDSample1.Infrastructure.Shared;
using DDDSample1.Infrastructure.VesselTypes;
using DDDSample1.Infrastructure.Vessels;
using DDDSample1.Infrastructure.Docks;
using DDDSample1.Infrastructure.VesselVisitNotifications;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Categories;
using DDDSample1.Domain.Products;
using DDDSample1.Domain.Families;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.Docks;
using DDDSample1.Domain.Qualifications;
using DDDSample1.Infrastructure.Qualifications;
using DDDSample1.Domain.VesselVisitNotifications;
using DDDSample1.Infrastructure.StorageAreas;
using DDDSample1.Domain.ShippingAgentRepresentative;
using DDDSample1.Infrastructure.ShippingAgentRepresentativeConfiguration;
using DDDSample1.Domain.StorageArea;
using DDDSample1.Domain.OperatingStaff;
using DDDSample1.Infrastructure.OperatingStaff;
using DDDSample1.Domain.ShippingAgents;
using DDDSample1.Infrastructure.ShippingAgents;
using DDDSample1.Infrastructure.Authentication;
using Microsoft.Extensions.FileProviders;
using System.IO;
using Microsoft.AspNetCore.Mvc;

using DDDSample1.Domain.PhysicalResources;
using DDDSample1.Infrastructure.PhysicalResources;

namespace DDDSample1
{
    public class Startup
    {
        public Startup(IConfiguration configuration)
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        // This method gets called by the runtime. Use this method to add services to the container.
        public void ConfigureServices(IServiceCollection services)
        {
            // Usar InMemory DB para testes
            var env = Configuration.GetValue<string>("ASPNETCORE_ENVIRONMENT") ?? "Production";
             services.Configure<ApiBehaviorOptions>(options =>
    {
        options.SuppressModelStateInvalidFilter = true;
    });
            if (env == "Testing")
            {
                services.AddDbContext<DDDSample1DbContext>(options =>
                    options.UseInMemoryDatabase("TestDatabase"));
            }
            else
            {
                services.AddDbContext<DDDSample1DbContext>(options =>
                    options.UseSqlServer(Configuration.GetConnectionString("DefaultConnection")));
            }
            
            ConfigureMyServices(services);


            services.AddControllers().AddNewtonsoftJson();
            // Swagger (.NET 5)
            services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
                {
                    Title = "DDDNetCore API",
                    Version = "v1"
                });
            });
            
            services.AddCors(options =>
            {
                options.AddDefaultPolicy(builder =>
                {
                    builder.WithOrigins("http://localhost:4200") 
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                });
            });
        }

        // This method gets called by the runtime. Use this method to configure the HTTP request pipeline.
        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {

            app.UseMiddleware<DDDSample1.Middlewares.ExceptionMiddleware>();

            if (env.IsDevelopment())
            {
                app.UseDeveloperExceptionPage();

                app.UseSwagger();
                app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "DDDNetCore API V1");
            c.RoutePrefix = string.Empty;
        });
            }
            else
            {
                // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
                app.UseHsts();
            }

            app.UseHttpsRedirection();

 
            app.UseRouting();
            
            app.UseCors();
            app.UseAuthorization();

            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
                endpoints.MapFallbackToFile("index.html");
            });
            
            
        }

        public void ConfigureMyServices(IServiceCollection services)
        {
            services.AddTransient<IUnitOfWork, UnitOfWork>();

            services.AddTransient<ICategoryRepository, CategoryRepository>();
            services.AddTransient<CategoryService>();

            services.AddTransient<IProductRepository, ProductRepository>();
            services.AddTransient<ProductService>();

            services.AddTransient<IFamilyRepository, FamilyRepository>();
            services.AddTransient<FamilyService>();

            services.AddTransient<IVesselTypeRepository, VesselTypeRepository>();
            services.AddTransient<VesselTypeService>();

            services.AddTransient<IVesselRepository, VesselRepository>();
            services.AddTransient<VesselService>();

            services.AddTransient<IDockRepository, DockRepository>();
            services.AddTransient<DockService>();

            services.AddTransient<IQualificationRepository, QualificationRepository>();
            services.AddTransient<QualificationService>();
            
            services.AddTransient<IVesselVisitNotificationRepository, VesselVisitNotificationRepository>();
            services.AddTransient<VesselVisitNotificationService>();

            services.AddTransient<IStorageAreaRepository, StorageAreaRepository>();
            services.AddTransient<StorageAreaService>();

            services.AddTransient<IShippingAgentRepresentativeRepository, ShippingAgentRepresentativeRepository>();
            services.AddTransient<ShippingAgentRepresentativeService>();

            services.AddTransient<ICargoManifestRepository, CargoManifestRepository>();
            services.AddTransient<CargoManifest>();

            services.AddTransient<IContainerRepository, ContainerRepository>();
            services.AddTransient<Container>();

            services.AddTransient<IPersonInfoRepository, PersonInfoRepository>();
            services.AddTransient<PersonInfoService>();
            
            services.AddTransient<IOperatingStaffRepository, OperatingStaffRepository>();
            services.AddTransient<OperatingStaffService>();
            
            services.AddTransient<IPhysicalResourceRepository, PhysicalResourceRepository>();
            services.AddTransient<PhysicalResourceService>();
            
            services.AddTransient<IVesselVisitDecisionLogRepository, VesselVisitDecisionLogRepository>();
            services.AddTransient<VesselVisitDecisionLog>();

            services.AddTransient<IShippingAgentRepository, ShippingAgentRepository>();
            services.AddTransient<ShippingAgentService>();
            
            services.AddTransient<IAppUserRepository, AppUserRepository>();
            services.AddTransient<GoogleAuthService>();

            services.AddTransient<IEmailService, EmailService>();
services.AddTransient<UserService>();
            
        }
    }
}
