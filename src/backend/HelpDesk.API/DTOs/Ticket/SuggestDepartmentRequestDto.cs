using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Ticket
{
    public class SuggestDepartmentRequestDto
    {
        [MaxLength(200)]
        public string? Title { get; set; }

        [Required]
        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;
    }
}
