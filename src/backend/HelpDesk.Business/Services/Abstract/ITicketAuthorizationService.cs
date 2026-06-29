using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface ITicketAuthorizationService
    {
        Task<bool> CanViewTicketAsync(
            TicketEntity ticket,
            int userId,
            string role);

        Task<bool> CanManageTicketAsync(
            TicketEntity ticket,
            int userId,
            string role);
    }
}