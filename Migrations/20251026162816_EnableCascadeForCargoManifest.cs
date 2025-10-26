using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class EnableCascadeForCargoManifest : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CargoManifests_VesselVisitNotifications_VvnId",
                table: "CargoManifests");

            migrationBuilder.AddForeignKey(
                name: "FK_CargoManifests_VesselVisitNotifications_VvnId",
                table: "CargoManifests",
                column: "VvnId",
                principalTable: "VesselVisitNotifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CargoManifests_VesselVisitNotifications_VvnId",
                table: "CargoManifests");

            migrationBuilder.AddForeignKey(
                name: "FK_CargoManifests_VesselVisitNotifications_VvnId",
                table: "CargoManifests",
                column: "VvnId",
                principalTable: "VesselVisitNotifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
