using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Ticket
{
    public class UpdateTicketDto
    {
        [Range(1, int.MaxValue)]
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        [Required]
        [RegularExpression("^(Open|In Progress|Transferred|Escalated|Resolved|Closed)$")]
        public string Status { get; set; } = string.Empty;

        [Required]
        [RegularExpression("^(Low|Medium|High)$")]
        public string Priority { get; set; } = string.Empty;

        [Range(1, int.MaxValue)]
        public int DepartmentId { get; set; }
    }
}
