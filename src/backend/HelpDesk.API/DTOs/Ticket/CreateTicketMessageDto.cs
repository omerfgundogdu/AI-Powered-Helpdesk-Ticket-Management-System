using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Http;

namespace HelpDesk.API.DTOs.Ticket
{
    public class CreateTicketMessageDto
    {
        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;

        public IFormFile? Attachment { get; set; }
    }
}
