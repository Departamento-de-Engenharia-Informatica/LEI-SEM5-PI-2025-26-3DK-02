using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddVesselsToVesselVisitNotification : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "VesselVisitNotifications",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<Guid>(
                name: "VesselVisitNotificationId",
                table: "Vessels",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ShippingAgentId",
                table: "Shipping_Agent_Representative",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ShippingAgentId1",
                table: "Shipping_Agent_Representative",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Shipping_Agent",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    LegalName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    AlternativeName = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Address = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TaxNumber = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Active1 = table.Column<bool>(type: "bit", nullable: false),
                    Active = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Shipping_Agent", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Vessels_VesselVisitNotificationId",
                table: "Vessels",
                column: "VesselVisitNotificationId");

            migrationBuilder.CreateIndex(
                name: "IX_Shipping_Agent_Representative_ShippingAgentId",
                table: "Shipping_Agent_Representative",
                column: "ShippingAgentId");

            migrationBuilder.CreateIndex(
                name: "IX_Shipping_Agent_Representative_ShippingAgentId1",
                table: "Shipping_Agent_Representative",
                column: "ShippingAgentId1");

            migrationBuilder.AddForeignKey(
                name: "FK_Shipping_Agent_Representative_Shipping_Agent_ShippingAgentId",
                table: "Shipping_Agent_Representative",
                column: "ShippingAgentId",
                principalTable: "Shipping_Agent",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Shipping_Agent_Representative_Shipping_Agent_ShippingAgentId1",
                table: "Shipping_Agent_Representative",
                column: "ShippingAgentId1",
                principalTable: "Shipping_Agent",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Vessels_VesselVisitNotifications_VesselVisitNotificationId",
                table: "Vessels",
                column: "VesselVisitNotificationId",
                principalTable: "VesselVisitNotifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Shipping_Agent_Representative_Shipping_Agent_ShippingAgentId",
                table: "Shipping_Agent_Representative");

            migrationBuilder.DropForeignKey(
                name: "FK_Shipping_Agent_Representative_Shipping_Agent_ShippingAgentId1",
                table: "Shipping_Agent_Representative");

            migrationBuilder.DropForeignKey(
                name: "FK_Vessels_VesselVisitNotifications_VesselVisitNotificationId",
                table: "Vessels");

            migrationBuilder.DropTable(
                name: "Shipping_Agent");

            migrationBuilder.DropIndex(
                name: "IX_Vessels_VesselVisitNotificationId",
                table: "Vessels");

            migrationBuilder.DropIndex(
                name: "IX_Shipping_Agent_Representative_ShippingAgentId",
                table: "Shipping_Agent_Representative");

            migrationBuilder.DropIndex(
                name: "IX_Shipping_Agent_Representative_ShippingAgentId1",
                table: "Shipping_Agent_Representative");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "VesselVisitNotifications");

            migrationBuilder.DropColumn(
                name: "VesselVisitNotificationId",
                table: "Vessels");

            migrationBuilder.DropColumn(
                name: "ShippingAgentId",
                table: "Shipping_Agent_Representative");

            migrationBuilder.DropColumn(
                name: "ShippingAgentId1",
                table: "Shipping_Agent_Representative");
        }
    }
}
