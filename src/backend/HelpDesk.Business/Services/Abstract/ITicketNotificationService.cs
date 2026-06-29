using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface ITicketNotificationService
    {
        Task NotifyTicketCreatedAsync(TicketEntity ticket);
        Task NotifyOwnershipTakenAsync(TicketEntity ticket, UserEntity agent);
        Task NotifyStatusUpdatedAsync(TicketEntity ticket, string newStatus);
        Task NotifyTicketAssignedAsync(TicketEntity ticket, int agentId);
        Task NotifyTicketTransferredAsync(TicketEntity ticket, int oldDepartmentId, int newDepartmentId);
        Task NotifyTicketEscalatedAsync(TicketEntity ticket);
    }
}
