using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddShippingAgentRepresentativeEntity : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "RepresentativeId1",
                table: "VesselVisitNotifications",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "SubmissionDate",
                table: "VesselVisitNotifications",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.CreateTable(
                name: "Shipping_Agent_Representative",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    CitizenId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Nationality = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    PhoneNumber = table.Column<int>(type: "int", nullable: false),
                    Active1 = table.Column<bool>(type: "bit", nullable: false),
                    Active = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Shipping_Agent_Representative", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisitNotifications_RepresentativeId1",
                table: "VesselVisitNotifications",
                column: "RepresentativeId1");

            migrationBuilder.CreateIndex(
                name: "IX_Shipping_Agent_Representative_CitizenId",
                table: "Shipping_Agent_Representative",
                column: "CitizenId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Shipping_Agent_Representative_Email",
                table: "Shipping_Agent_Representative",
                column: "Email",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "FK_VesselVisitNotifications_Shipping_Agent_Representative_RepresentativeId1",
                table: "VesselVisitNotifications",
                column: "RepresentativeId1",
                principalTable: "Shipping_Agent_Representative",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_VesselVisitNotifications_Shipping_Agent_Representative_RepresentativeId1",
                table: "VesselVisitNotifications");

            migrationBuilder.DropTable(
                name: "Shipping_Agent_Representative");

            migrationBuilder.DropIndex(
                name: "IX_VesselVisitNotifications_RepresentativeId1",
                table: "VesselVisitNotifications");

            migrationBuilder.DropColumn(
                name: "RepresentativeId1",
                table: "VesselVisitNotifications");

            migrationBuilder.DropColumn(
                name: "SubmissionDate",
                table: "VesselVisitNotifications");
        }
    }
}
