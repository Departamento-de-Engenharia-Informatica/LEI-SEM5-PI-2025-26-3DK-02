using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddDockVesselTypeRelation : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VesselTypes_Docks_DockId",
                table: "VesselTypes");

            migrationBuilder.DropIndex(
                name: "IX_VesselTypes_DockId",
                table: "VesselTypes");

            migrationBuilder.DropColumn(
                name: "DockId",
                table: "VesselTypes");

            migrationBuilder.CreateTable(
                name: "DockVesselType",
                columns: table => new
                {
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    VesselTypeId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DockVesselType", x => new { x.DockId, x.VesselTypeId });
                    table.ForeignKey(
                        name: "FK_DockVesselType_Docks_DockId",
                        column: x => x.DockId,
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_DockVesselType_VesselTypes_VesselTypeId",
                        column: x => x.VesselTypeId,
                        principalTable: "VesselTypes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DockVesselType_VesselTypeId",
                table: "DockVesselType",
                column: "VesselTypeId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DockVesselType");

            migrationBuilder.AddColumn<Guid>(
                name: "DockId",
                table: "VesselTypes",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "Active1",
                table: "Docks",
                type: "bit",
                nullable: false,
                defaultValue: false);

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
    }
}
