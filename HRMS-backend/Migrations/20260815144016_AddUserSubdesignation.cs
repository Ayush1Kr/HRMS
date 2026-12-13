using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HRMS.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddUserSubdesignation : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "SubdesignationId",
                table: "Users",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Users_SubdesignationId",
                table: "Users",
                column: "SubdesignationId");

            migrationBuilder.AddForeignKey(
                name: "FK_Users_Subdesignations_SubdesignationId",
                table: "Users",
                column: "SubdesignationId",
                principalTable: "Subdesignations",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Users_Subdesignations_SubdesignationId",
                table: "Users");

            migrationBuilder.DropIndex(
                name: "IX_Users_SubdesignationId",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "SubdesignationId",
                table: "Users");
        }
    }
}
