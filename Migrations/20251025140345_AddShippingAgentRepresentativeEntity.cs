using Microsoft.EntityFrameworkCore.Migrations;

namespace DDDNetCore.Migrations
{
    public partial class AddShippingAgentRepresentativeEntity : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Active1",
                table: "Shipping_Agent_Representative");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "Active1",
                table: "Shipping_Agent_Representative",
                type: "bit",
                nullable: false,
                defaultValue: false);
        }
    }
}
