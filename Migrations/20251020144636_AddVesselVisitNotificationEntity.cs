using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddVesselVisitNotificationEntity : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Qualifications",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Active1 = table.Column<bool>(type: "bit", nullable: false),
                    Active = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Qualifications", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "StorageAreas",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Code = table.Column<string>(type: "nvarchar(32)", maxLength: 32, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: false),
                    Type = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    MaxCapacityTEU = table.Column<int>(type: "int", nullable: false),
                    CurrentOccupancyTEU = table.Column<int>(type: "int", nullable: false),
                    PortScope = table.Column<bool>(type: "bit", nullable: false),
                    Active = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StorageAreas", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "StorageAreaServedDocks",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DistanceMeters = table.Column<int>(type: "int", nullable: false),
                    StorageAreaId = table.Column<Guid>(type: "uniqueidentifier", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StorageAreaServedDocks", x => x.Id);
                    table.ForeignKey(
                        name: "FK_StorageAreaServedDocks_StorageAreas_StorageAreaId",
                        column: x => x.StorageAreaId,
                        principalTable: "StorageAreas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "Container",
                columns: table => new
                {
                    ContainerId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    CargoType = table.Column<int>(type: "int", nullable: false),
                    Contents = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Bay = table.Column<int>(type: "int", nullable: false),
                    Row = table.Column<int>(type: "int", nullable: false),
                    Tier = table.Column<int>(type: "int", nullable: false),
                    CargoManifestId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Container", x => x.ContainerId);
                });

            migrationBuilder.CreateTable(
                name: "PersonInfo",
                columns: table => new
                {
                    CitizenId = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Nationality = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CrewInfoId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PersonInfo", x => x.CitizenId);
                });

            migrationBuilder.CreateTable(
                name: "CrewInfo",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    CaptainCitizenId = table.Column<int>(type: "int", nullable: true),
                    CrewCount = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CrewInfo", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CrewInfo_PersonInfo_CaptainCitizenId",
                        column: x => x.CaptainCitizenId,
                        principalTable: "PersonInfo",
                        principalColumn: "CitizenId",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "VesselVisitNotifications",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    ETA = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ETD = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CrewInfoId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    DangerousCargo = table.Column<bool>(type: "bit", nullable: false),
                    SpecialInstructions = table.Column<string>(type: "nvarchar(max)", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_VesselVisitNotifications", x => x.Id);
                    table.ForeignKey(
                        name: "FK_VesselVisitNotifications_CrewInfo_CrewInfoId",
                        column: x => x.CrewInfoId,
                        principalTable: "CrewInfo",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "CargoManifest",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Type = table.Column<int>(type: "int", nullable: false),
                    TotalContainers = table.Column<int>(type: "int", nullable: false),
                    VesselVisitNotificationId = table.Column<Guid>(type: "uniqueidentifier", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CargoManifest", x => x.Id);
                    table.ForeignKey(
                        name: "FK_CargoManifest_VesselVisitNotifications_VesselVisitNotificationId",
                        column: x => x.VesselVisitNotificationId,
                        principalTable: "VesselVisitNotifications",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_CargoManifest_VesselVisitNotificationId",
                table: "CargoManifest",
                column: "VesselVisitNotificationId");

            migrationBuilder.CreateIndex(
                name: "IX_Container_CargoManifestId",
                table: "Container",
                column: "CargoManifestId");

            migrationBuilder.CreateIndex(
                name: "IX_CrewInfo_CaptainCitizenId",
                table: "CrewInfo",
                column: "CaptainCitizenId");

            migrationBuilder.CreateIndex(
                name: "IX_PersonInfo_CrewInfoId",
                table: "PersonInfo",
                column: "CrewInfoId");

            migrationBuilder.CreateIndex(
                name: "IX_StorageAreas_Code",
                table: "StorageAreas",
                column: "Code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_StorageAreaServedDocks_StorageAreaId",
                table: "StorageAreaServedDocks",
                column: "StorageAreaId");

            migrationBuilder.CreateIndex(
                name: "IX_VesselVisitNotifications_CrewInfoId",
                table: "VesselVisitNotifications",
                column: "CrewInfoId");

            migrationBuilder.AddForeignKey(
                name: "FK_Container_CargoManifest_CargoManifestId",
                table: "Container",
                column: "CargoManifestId",
                principalTable: "CargoManifest",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_PersonInfo_CrewInfo_CrewInfoId",
                table: "PersonInfo",
                column: "CrewInfoId",
                principalTable: "CrewInfo",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_CrewInfo_PersonInfo_CaptainCitizenId",
                table: "CrewInfo");

            migrationBuilder.DropTable(
                name: "Container");

            migrationBuilder.DropTable(
                name: "Qualifications");

            migrationBuilder.DropTable(
                name: "StorageAreaServedDocks");

            migrationBuilder.DropTable(
                name: "CargoManifest");

            migrationBuilder.DropTable(
                name: "StorageAreas");

            migrationBuilder.DropTable(
                name: "VesselVisitNotifications");

            migrationBuilder.DropTable(
                name: "PersonInfo");

            migrationBuilder.DropTable(
                name: "CrewInfo");
        }
    }
}
