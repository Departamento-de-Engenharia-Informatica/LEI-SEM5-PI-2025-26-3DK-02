using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddSecurityMembersToVesselVisitNotification : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Apenas adiciona a coluna SecurityMembers
            migrationBuilder.AddColumn<string>(
                name: "SecurityMembers",
                table: "VesselVisitNotifications",
                type: "nvarchar(max)",
                nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Remove a coluna caso faça rollback
            migrationBuilder.DropColumn(
                name: "SecurityMembers",
                table: "VesselVisitNotifications");
        }
    }
}