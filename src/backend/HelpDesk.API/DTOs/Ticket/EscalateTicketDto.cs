using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Ticket
{
    public class EscalateTicketDto
    {
        [Required]
        [MaxLength(1000)]
        public string Reason { get; set; } = string.Empty;
    }
}
