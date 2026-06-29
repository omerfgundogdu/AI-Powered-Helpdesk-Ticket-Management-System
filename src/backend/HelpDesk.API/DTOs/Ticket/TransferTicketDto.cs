using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Ticket
{
    public class TransferTicketDto
    {
        [Range(1, int.MaxValue)]
        public int DepartmentId { get; set; }
    }
}
