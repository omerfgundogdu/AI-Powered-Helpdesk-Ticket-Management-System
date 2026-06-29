using HelpDesk.Core.Entities;

namespace HelpDesk.DataAccess.Repositories.Abstract
{
    public interface ITicketRepository
    {
        Task<List<TicketEntity>> GetAllAsync();
        Task<TicketEntity?> GetByIdAsync(int id);
        Task AddAsync(TicketEntity ticket);
        Task UpdateAsync(TicketEntity ticket);
        Task DeleteAsync(TicketEntity ticket);
    }
}