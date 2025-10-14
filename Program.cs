using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.OpenApi.Models;
using DDDSample1.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace DDDSample1
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            // Adiciona serviços
            builder.Services.AddControllers();
            builder.Services.AddDbContext<DDDSample1DbContext>(options =>
                options.UseInMemoryDatabase("DDDSample1Db")); // Usando banco de dados em memória para simplicidade
            builder.Services.AddEndpointsApiExplorer(); // necessário para OpenAPI
            builder.Services.AddSwaggerGen(c =>
            {
                c.SwaggerDoc("v1", new OpenApiInfo
                {
                    Title = "DDDSample1 API",
                    Version = "v1",
                    Description = "Documentação da API usando Swagger/OpenAPI"
                });
            });

            var app = builder.Build();

            // Configura o Swagger
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI(c =>
                {
                    c.SwaggerEndpoint("/swagger/v1/swagger.json", "DDDSample1 API v1");
                    c.RoutePrefix = string.Empty; // Swagger abre na raiz do app
                });
            }

            app.UseHttpsRedirection();

            app.UseAuthorization();

            app.MapControllers(); // mapeia os controllers

            app.Run();
        }
    }
}
