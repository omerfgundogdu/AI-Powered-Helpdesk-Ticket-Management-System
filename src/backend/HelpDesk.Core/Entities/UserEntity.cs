namespace HelpDesk.Core.Entities
{
    public class UserEntity
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string Role { get; set; } = "User";
        public int? DepartmentId { get; set; }
        public DepartmentEntity? Department { get; set; }
        public ICollection<TicketEntity>? AssignedTickets { get; set; }
        public ICollection<TicketEntity>? Tickets { get; set; }
        public ICollection<TicketMessageEntity>? Messages { get; set; }
        public ICollection<NotificationEntity>? Notifications { get; set; }
    }
}
