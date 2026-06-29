using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HelpDesk.DataAccess.Migrations
{
    /// <inheritdoc />
    public partial class AddTicketMessageAttachments : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "AttachmentContentType",
                table: "TicketMessages",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AttachmentFileName",
                table: "TicketMessages",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AttachmentFilePath",
                table: "TicketMessages",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AttachmentContentType",
                table: "TicketMessages");

            migrationBuilder.DropColumn(
                name: "AttachmentFileName",
                table: "TicketMessages");

            migrationBuilder.DropColumn(
                name: "AttachmentFilePath",
                table: "TicketMessages");
        }
    }
}
