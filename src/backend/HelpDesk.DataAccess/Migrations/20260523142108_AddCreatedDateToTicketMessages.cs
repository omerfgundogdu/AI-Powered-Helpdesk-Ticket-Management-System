using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HelpDesk.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddCreatedDateToTicketMessages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TicketMessages_Users_SenderId",
                table: "TicketMessages");

            migrationBuilder.RenameColumn(
                name: "SenderId",
                table: "TicketMessages",
                newName: "UserId");

            migrationBuilder.RenameColumn(
                name: "CreatedAt",
                table: "TicketMessages",
                newName: "CreatedDate");

            migrationBuilder.RenameIndex(
                name: "IX_TicketMessages_SenderId",
                table: "TicketMessages",
                newName: "IX_TicketMessages_UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_TicketMessages_Users_UserId",
                table: "TicketMessages",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_TicketMessages_Users_UserId",
                table: "TicketMessages");

            migrationBuilder.RenameColumn(
                name: "UserId",
                table: "TicketMessages",
                newName: "SenderId");

            migrationBuilder.RenameColumn(
                name: "CreatedDate",
                table: "TicketMessages",
                newName: "CreatedAt");

            migrationBuilder.RenameIndex(
                name: "IX_TicketMessages_UserId",
                table: "TicketMessages",
                newName: "IX_TicketMessages_SenderId");

            migrationBuilder.AddForeignKey(
                name: "FK_TicketMessages_Users_SenderId",
                table: "TicketMessages",
                column: "SenderId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
