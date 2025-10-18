using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddDockHistory : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DockHistory",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    DockId = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    PreviousStr = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    CurrentStr = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    PreviousNum = table.Column<int>(type: "int", nullable: true),
                    CurrentNum = table.Column<int>(type: "int", nullable: true),
                    PreviousFloat = table.Column<float>(type: "real", nullable: true),
                    CurrentFloat = table.Column<float>(type: "real", nullable: true),
                    PreviousVesselTypes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    CurrentVesselTypes = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ChangeType = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DockHistory", x => x.Id);
                    table.ForeignKey(
                        name: "FK_DockHistory_Docks_DockId",
                        column: x => x.DockId,
                        principalTable: "Docks",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_DockHistory_DockId",
                table: "DockHistory",
                column: "DockId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "DockHistory");
        }
    }
}
