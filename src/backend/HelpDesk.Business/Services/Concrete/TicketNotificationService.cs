using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Repositories.Abstract;

namespace HelpDesk.Business.Services.Concrete
{
    public class TicketNotificationService : ITicketNotificationService
    {
        private const string NewTicketCreatedTitle = "New Ticket Created";
        private const string NewTicketAssignedTitle = "New Ticket Assigned";
        private const string TicketAssignedTitle = "Ticket Assigned";
        private const string TicketStatusUpdatedTitle = "Ticket Status Updated";
        private const string NewTicketTransferredTitle = "New Ticket Transferred";
        private const string TicketTransferredTitle = "Ticket Transferred";
        private const string TicketEscalatedTitle = "Ticket Escalated";

        private readonly IUserRepository _userRepository;
        private readonly IDepartmentRepository _departmentRepository;
        private readonly INotificationService _notificationService;

        public TicketNotificationService(
            IUserRepository userRepository,
            IDepartmentRepository departmentRepository,
            INotificationService notificationService)
        {
            _userRepository = userRepository;
            _departmentRepository = departmentRepository;
            _notificationService = notificationService;
        }

        public async Task NotifyTicketCreatedAsync(TicketEntity ticket)
        {
            var recipientIds = await GetDepartmentUserIdsAsync(
                ticket.DepartmentId,
                includeAgents: true,
                includeSupervisors: false);

            await _notificationService.CreateNotificationsAsync(
                recipientIds,
                ticket.Id,
                NewTicketCreatedTitle,
                $"A new ticket #{ticket.Id} was created in your department.");
        }

        public async Task NotifyOwnershipTakenAsync(TicketEntity ticket, UserEntity agent)
        {
            await _notificationService.CreateNotificationAsync(
                ticket.UserId,
                ticket.Id,
                TicketAssignedTitle,
                $"Your ticket has been assigned to {agent.Name}.");
        }

        public async Task NotifyStatusUpdatedAsync(TicketEntity ticket, string newStatus)
        {
            await _notificationService.CreateNotificationAsync(
                ticket.UserId,
                ticket.Id,
                TicketStatusUpdatedTitle,
                $"Your ticket #{ticket.Id} status has been updated to {newStatus}.");
        }

        public async Task NotifyTicketAssignedAsync(TicketEntity ticket, int agentId)
        {
            await _notificationService.CreateNotificationAsync(
                agentId,
                ticket.Id,
                NewTicketAssignedTitle,
                $"Ticket #{ticket.Id} has been assigned to you.");
        }

        public async Task NotifyTicketTransferredAsync(
            TicketEntity ticket,
            int oldDepartmentId,
            int newDepartmentId)
        {
            if (oldDepartmentId == newDepartmentId)
                return;

            var department = await _departmentRepository.GetByIdAsync(newDepartmentId);

            if (department != null)
            {
                await _notificationService.CreateNotificationAsync(
                    ticket.UserId,
                    ticket.Id,
                    TicketTransferredTitle,
                    $"Your ticket #{ticket.Id} has been transferred to {department.Name}.");
            }

            var recipientIds = await GetDepartmentUserIdsAsync(
                newDepartmentId,
                includeAgents: true,
                includeSupervisors: true);

            await _notificationService.CreateNotificationsAsync(
                recipientIds,
                ticket.Id,
                NewTicketTransferredTitle,
                $"Ticket #{ticket.Id} has been transferred to your department.");
        }

        public async Task NotifyTicketEscalatedAsync(TicketEntity ticket)
        {
            await _notificationService.CreateNotificationAsync(
                ticket.UserId,
                ticket.Id,
                TicketEscalatedTitle,
                $"Your ticket #{ticket.Id} has been escalated for supervisor review.");

            var recipientIds = await GetDepartmentUserIdsAsync(
                ticket.DepartmentId,
                includeAgents: false,
                includeSupervisors: true);

            await _notificationService.CreateNotificationsAsync(
                recipientIds,
                ticket.Id,
                TicketEscalatedTitle,
                $"Ticket #{ticket.Id} has been escalated in your department.");
        }

        private async Task<IReadOnlyCollection<int>> GetDepartmentUserIdsAsync(
            int departmentId,
            bool includeAgents,
            bool includeSupervisors)
        {
            var users = await _userRepository.GetAllAsync();

            return users
                .Where(user =>
                    user.DepartmentId == departmentId &&
                    ((includeAgents && user.Role == "Agent") ||
                     (includeSupervisors && user.Role == "Supervisor")))
                .Select(user => user.Id)
                .Distinct()
                .ToArray();
        }
    }
}
