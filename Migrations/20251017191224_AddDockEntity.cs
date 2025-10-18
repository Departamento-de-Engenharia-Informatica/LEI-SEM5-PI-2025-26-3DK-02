using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddDockEntity : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "DockId",
                table: "VesselTypes",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Docks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Active1 = table.Column<bool>(type: "bit", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Location = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Length = table.Column<float>(type: "real", nullable: false),
                    Depth = table.Column<float>(type: "real", nullable: false),
                    MaxDraft = table.Column<float>(type: "real", nullable: false),
                    STSCranes = table.Column<int>(type: "int", nullable: false),
                    Active = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Docks", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_VesselTypes_DockId",
                table: "VesselTypes",
                column: "DockId");

            migrationBuilder.AddForeignKey(
                name: "FK_VesselTypes_Docks_DockId",
                table: "VesselTypes",
                column: "DockId",
                principalTable: "Docks",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VesselTypes_Docks_DockId",
                table: "VesselTypes");

            migrationBuilder.DropTable(
                name: "Docks");

            migrationBuilder.DropIndex(
                name: "IX_VesselTypes_DockId",
                table: "VesselTypes");

            migrationBuilder.DropColumn(
                name: "DockId",
                table: "VesselTypes");
        }
    }
}
