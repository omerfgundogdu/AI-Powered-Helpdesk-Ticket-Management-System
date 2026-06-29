namespace HelpDesk.Core.Entities
{
    public class DepartmentEntity
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;

        public ICollection<TicketEntity>? Tickets { get; set; }
    }
}