namespace HelpDesk.Core.Entities
{
    public class TicketMessageEntity
    {
        public int Id { get; set; }

        public string Content { get; set; } = string.Empty;

        public string? AttachmentFileName { get; set; }

        public string? AttachmentFilePath { get; set; }

        public string? AttachmentContentType { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public int TicketId { get; set; }
        public TicketEntity Ticket { get; set; } = null!;

        public int UserId { get; set; }
        public UserEntity User { get; set; } = null!;
    }
}
