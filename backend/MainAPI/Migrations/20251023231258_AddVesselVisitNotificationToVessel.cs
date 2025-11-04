using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddVesselVisitNotificationToVessel : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Vessels_VesselVisitNotifications_VesselVisitNotificationId",
                table: "Vessels");

            migrationBuilder.AddForeignKey(
                name: "FK_Vessels_VesselVisitNotifications_VesselVisitNotificationId",
                table: "Vessels",
                column: "VesselVisitNotificationId",
                principalTable: "VesselVisitNotifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Vessels_VesselVisitNotifications_VesselVisitNotificationId",
                table: "Vessels");

            migrationBuilder.AddForeignKey(
                name: "FK_Vessels_VesselVisitNotifications_VesselVisitNotificationId",
                table: "Vessels",
                column: "VesselVisitNotificationId",
                principalTable: "VesselVisitNotifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
