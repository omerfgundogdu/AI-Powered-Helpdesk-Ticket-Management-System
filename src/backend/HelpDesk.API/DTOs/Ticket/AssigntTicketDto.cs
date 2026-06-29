using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Ticket
{
    public class AssignTicketDto
    {
        [Range(1, int.MaxValue)]
        public int AgentId { get; set; }
    }
}
