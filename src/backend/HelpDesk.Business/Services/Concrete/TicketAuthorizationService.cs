using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Concrete
{
    public class TicketAuthorizationService : ITicketAuthorizationService
    {
        private readonly IUserService _userService;

        public TicketAuthorizationService(IUserService userService)
        {
            _userService = userService;
        }

        public async Task<bool> CanViewTicketAsync(
            TicketEntity ticket,
            int userId,
            string role)
        {
            if (role == "Admin")
                return true;

            if (role == "User")
                return ticket.UserId == userId;

            var currentUser = await _userService.GetByIdAsync(userId);

            if (currentUser == null || currentUser.DepartmentId == null)
                return false;

            if (role == "Agent")
            {
                return ticket.AssignedAgentId == userId ||
                       ticket.DepartmentId == currentUser.DepartmentId;
            }

            if (role == "Supervisor")
            {
                return ticket.DepartmentId == currentUser.DepartmentId;
            }

            return false;
        }

        public async Task<bool> CanManageTicketAsync(
            TicketEntity ticket,
            int userId,
            string role)
        {
            if (role == "Admin")
                return true;

            var currentUser = await _userService.GetByIdAsync(userId);

            if (currentUser == null || currentUser.DepartmentId == null)
                return false;

            if (role == "Supervisor")
            {
                return ticket.DepartmentId == currentUser.DepartmentId;
            }

            if (role == "Agent")
            {
                return ticket.AssignedAgentId == userId;
            }

            return false;
        }
    }
}