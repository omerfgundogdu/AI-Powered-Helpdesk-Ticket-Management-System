using HelpDesk.Core.Files;
using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface ITicketMessageService
    {
        Task<TicketMessageEntity> AddAsync(int ticketId, int userId, string content, FileUploadRequest? attachment = null);
        Task<List<TicketMessageEntity>> GetByTicketIdAsync(int ticketId);
    }
}
