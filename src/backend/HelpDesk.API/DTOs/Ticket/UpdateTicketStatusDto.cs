using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Ticket
{
    public class UpdateTicketStatusDto
    {
        [Required]
        [RegularExpression("^(Open|In Progress|Transferred|Escalated|Resolved|Closed)$")]
        public string Status { get; set; } = string.Empty;
    }
}
