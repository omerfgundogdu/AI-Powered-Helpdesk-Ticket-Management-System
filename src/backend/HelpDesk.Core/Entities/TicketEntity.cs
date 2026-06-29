namespace HelpDesk.Core.Entities
{
    public class TicketEntity
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;

        public string Status { get; set; } = "Open";
        public string Priority { get; set; } = "Medium";

        public int UserId { get; set; }
        public UserEntity? User { get; set; }

        public int? AssignedAgentId { get; set; }
        public UserEntity? AssignedAgent { get; set; }

        public int DepartmentId { get; set; }
        public DepartmentEntity? Department { get; set; }

        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;

        public ICollection<TicketMessageEntity> Messages { get; set; }
    = new List<TicketMessageEntity>();

        public ICollection<NotificationEntity> Notifications { get; set; }
    = new List<NotificationEntity>();
    }
}
