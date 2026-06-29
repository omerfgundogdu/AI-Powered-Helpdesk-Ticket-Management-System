namespace HelpDesk.API.DTOs.Ticket
{
    public class GetTicketMessageDto
    {
        public int Id { get; set; }

        public string Content { get; set; } = string.Empty;

        public string UserName { get; set; } = string.Empty;

        public string SenderRole { get; set; } = string.Empty;

        public string? SenderDepartmentName { get; set; }

        public DateTime CreatedDate { get; set; }

        public string? AttachmentFileName { get; set; }

        public string? AttachmentContentType { get; set; }

        public string? AttachmentUrl { get; set; }
    }
}
