namespace HelpDesk.API.DTOs.Ticket
{
    public class GetTicketDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public int UserId { get; set; }
        public string UserName { get; set; } = string.Empty;
        public string UserEmail { get; set; } = string.Empty;
        public int? AssignedAgentId { get; set; }
        public string AssignedAgentName { get; set; } = string.Empty;
        public string AssignedAgentEmail { get; set; } = string.Empty;
        public int DepartmentId { get; set; }
        public DateTime CreatedDate { get; set; }
    }
}
