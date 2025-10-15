using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.OpenApi.Models;
using DDDSample1.Infrastructure;
using DDDSample1.Infrastructure.Shared;
using DDDSample1.Infrastructure.Vessels;
using DDDSample1.Infrastructure.VesselTypes;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Vessels;
using DDDSample1.Domain.VesselTypes;
using DDDSample1.Domain.Categories;
using DDDSample1.Infrastructure.Categories;
using DDDSample1.Domain.Products;
using DDDSample1.Infrastructure.Products;
using DDDSample1.Domain.Families;
using DDDSample1.Infrastructure.Families;
using DDDSample1.Domain.StorageAreas;
using DDDSample1.Infrastructure.StorageAreas;

namespace DDDSample1
{
    public class Startup
    {
        public Startup(IConfiguration configuration)
        {
            Configuration = configuration;
        }

        public IConfiguration Configuration { get; }

        
        public void ConfigureServices(IServiceCollection services)
        {
            
            services.AddDbContext<DDDSample1DbContext>(opt =>
                opt.UseInMemoryDatabase("DDDSample1DB")
                   .ReplaceService<IValueConverterSelector, StronglyEntityIdValueConverterSelector>()
            );

            // Registo dos serviços do domínio
            ConfigureMyServices(services);

            // Controllers e JSON
            services.AddControllers().AddNewtonsoftJson();

            // Swagger/OpenAPI
            services.AddEndpointsApiExplorer();
            services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "DDDSample1 API",
                    Version = "v1",
                    Description = "Documentação da API usando Swagger/OpenAPI"
                });
            });
        }

        // Configura pipeline HTTP
        public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
        {
            if (env.IsDevelopment())
            {
                app.UseDeveloperExceptionPage();

                app.UseSwagger();
                app.UseSwaggerUI(c =>
                {
                    c.SwaggerEndpoint("/swagger/v1/swagger.json", "DDDSample1 API v1");
                    c.RoutePrefix = string.Empty; 
                });
            }
            else
            {
                app.UseHsts();
            }

            app.UseHttpsRedirection();
            app.UseRouting();
            app.UseAuthorization();

            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
            });
        }

        // Registo de serviços do domínio
        public void ConfigureMyServices(IServiceCollection services)
        {
            // Unidade de trabalho
            services.AddTransient<IUnitOfWork, UnitOfWork>();

    
            services.AddTransient<ICategoryRepository, CategoryRepository>();
            services.AddTransient<CategoryService>();

            services.AddTransient<IProductRepository, ProductRepository>();
            services.AddTransient<ProductService>();

            services.AddTransient<IFamilyRepository, FamilyRepository>();
            services.AddTransient<FamilyService>();

            services.AddTransient<IStorageAreaRepository, StorageAreaRepository>();
            services.AddTransient<StorageAreaService>();

            // --- Vessel Types ---
            services.AddTransient<IVesselTypeRepository, VesselTypeRepository>();
            services.AddTransient<VesselTypeService>();

            // --- Vessels ---
            services.AddTransient<IVesselRepository, VesselRepository>();
            services.AddTransient<VesselService>(); 
        }
    }
}
