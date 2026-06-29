using HelpDesk.Core.Entities;

namespace HelpDesk.DataAccess.Repositories.Abstract
{
    public interface ITicketMessageRepository
    {
        Task AddAsync(TicketMessageEntity message);
        Task<List<TicketMessageEntity>> GetByTicketIdAsync(int ticketId);
    }
}