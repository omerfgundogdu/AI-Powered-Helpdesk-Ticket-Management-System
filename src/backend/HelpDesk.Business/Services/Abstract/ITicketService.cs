using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface ITicketService
    {
        Task<List<TicketEntity>> GetAllAsync();
        Task<List<TicketEntity>> GetAllAsync(int userId, string? role);
        Task<TicketEntity?> GetByIdAsync(int id);
        Task AddAsync(TicketEntity ticket);
        Task<TicketEntity> AddAsync(string title, string description, string priority, int userId, int departmentId);
        Task UpdateAsync(TicketEntity ticket);
        Task<TicketEntity?> UpdateAsync(int ticketId, string title, string description, string status, string priority, int departmentId);
        Task<TicketEntity?> TakeOwnershipAsync(int ticketId, int agentId);
        Task<bool> UpdateStatusAsync(int ticketId, string status);

        Task<bool> AssignTicketAsync(int ticketId, int agentId);
        Task<bool> TransferTicketAsync(int ticketId, int departmentId);
        Task<bool> EscalateTicketAsync(int ticketId, string reason);

        Task DeleteAsync(int id);
    }
}
