using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Repositories.Abstract;

namespace HelpDesk.Business.Services.Concrete
{
    public class TicketService : ITicketService
    {
        private const string ClosedTicketModificationMessage =
            "Closed tickets cannot be modified.";
        private readonly ITicketRepository _ticketRepository;
        private readonly IUserRepository _userRepository;
        private readonly IDepartmentRepository _departmentRepository;
        private readonly ITicketNotificationService _ticketNotificationService;

        public TicketService(
            ITicketRepository ticketRepository,
            IUserRepository userRepository,
            IDepartmentRepository departmentRepository,
            ITicketNotificationService ticketNotificationService)
        {
            _ticketRepository = ticketRepository;
            _userRepository = userRepository;
            _departmentRepository = departmentRepository;
            _ticketNotificationService = ticketNotificationService;
        }

        public async Task<List<TicketEntity>> GetAllAsync()
        {
            return await _ticketRepository.GetAllAsync();
        }

        public async Task<List<TicketEntity>> GetAllAsync(int userId, string? role)
        {
            var tickets = await _ticketRepository.GetAllAsync();

            if (role == "Admin")
            {
                return tickets;
            }

            if (role == "User")
            {
                return tickets.Where(t => t.UserId == userId).ToList();
            }

            if (role == "Agent")
            {
                var departmentId = await GetRequiredDepartmentIdAsync(userId, role);

                return tickets.Where(t =>
                    t.AssignedAgentId == userId ||
                    (t.AssignedAgentId == null && t.DepartmentId == departmentId)
                ).ToList();
            }

            if (role == "Supervisor")
            {
                var departmentId = await GetRequiredDepartmentIdAsync(userId, role);

                return tickets.Where(t => t.DepartmentId == departmentId).ToList();
            }

            throw new UnauthorizedAccessException("Invalid role.");
        }

        public async Task<TicketEntity?> GetByIdAsync(int id)
        {
            return await _ticketRepository.GetByIdAsync(id);
        }

        public async Task AddAsync(TicketEntity ticket)
        {
            await _ticketRepository.AddAsync(ticket);
        }

        public async Task<TicketEntity> AddAsync(string title, string description, string priority, int userId, int departmentId)
        {
            var ticket = new TicketEntity
            {
                Title = title,
                Description = description,
                Priority = priority,
                UserId = userId,
                DepartmentId = departmentId,
                Status = "Open",
                CreatedDate = DateTime.UtcNow
            };

            await _ticketRepository.AddAsync(ticket);
            await _ticketNotificationService.NotifyTicketCreatedAsync(ticket);

            return ticket;
        }

        public async Task UpdateAsync(TicketEntity ticket)
        {
            EnsureTicketCanBeModified(ticket);
            await _ticketRepository.UpdateAsync(ticket);
        }

        public async Task<TicketEntity?> UpdateAsync(int ticketId, string title, string description, string status, string priority, int departmentId)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                return null;

            EnsureTicketCanBeModified(ticket);

            var previousStatus = ticket.Status;

            var allowedStatuses = new[]
            {
                "Open",
                "In Progress",
                "Resolved",
                "Closed",
                "Escalated",
                "Transferred"
            };

            if (!allowedStatuses.Contains(status))
                throw new ArgumentException("Invalid status.");

            if (ticket.DepartmentId != departmentId)
                throw new InvalidOperationException("Use transfer endpoint to change ticket department.");

            ticket.Title = title;
            ticket.Description = description;
            ticket.Status = status;
            ticket.Priority = priority;
            ticket.DepartmentId = departmentId;

            await _ticketRepository.UpdateAsync(ticket);

            if (!string.Equals(previousStatus, status, StringComparison.Ordinal))
            {
                await _ticketNotificationService.NotifyStatusUpdatedAsync(ticket, status);
            }

            return ticket;
        }

        public async Task<TicketEntity?> TakeOwnershipAsync(int ticketId, int agentId)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                return null;

            EnsureTicketCanBeModified(ticket);

            var agent = await _userRepository.GetByIdAsync(agentId);

            if (agent == null)
                throw new InvalidOperationException("Agent not found.");

            if (agent.Role != "Agent")
                throw new InvalidOperationException("Assigned user is not an agent.");

            if (agent.DepartmentId == null)
                throw new InvalidOperationException("Agent does not have a department assigned.");

            if (ticket.DepartmentId != agent.DepartmentId)
                throw new InvalidOperationException("You can only take ownership of tickets in your own department.");

            if (ticket.AssignedAgentId != null)
                throw new InvalidOperationException("Ticket is already assigned to an agent.");

            ticket.AssignedAgentId = agentId;
            ticket.Status = "In Progress";

            await _ticketRepository.UpdateAsync(ticket);
            await _ticketNotificationService.NotifyOwnershipTakenAsync(ticket, agent);

            return ticket;
        }

        public async Task<bool> UpdateStatusAsync(int ticketId, string status)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                return false;

            EnsureTicketCanBeModified(ticket);

            var previousStatus = ticket.Status;

            var allowedStatuses = new[]
            {
                "Open",
                "In Progress",
                "Resolved",
                "Closed",
                "Escalated",
                "Transferred"
            };

            if (!allowedStatuses.Contains(status))
                throw new ArgumentException("Invalid status.");

            ticket.Status = status;

            await _ticketRepository.UpdateAsync(ticket);

            if (!string.Equals(previousStatus, status, StringComparison.Ordinal))
            {
                await _ticketNotificationService.NotifyStatusUpdatedAsync(ticket, status);
            }

            return true;
        }

        public async Task<bool> AssignTicketAsync(int ticketId, int agentId)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                return false;

            EnsureTicketCanBeModified(ticket);

            var previousAssignedAgentId = ticket.AssignedAgentId;

            var agent = await _userRepository.GetByIdAsync(agentId);

            if (agent == null)
                throw new InvalidOperationException("Agent not found.");

            if (agent.Role != "Agent")
                throw new InvalidOperationException("Assigned user is not an agent.");

            if (agent.DepartmentId != ticket.DepartmentId)
                throw new InvalidOperationException("Agent must belong to the same department as the ticket.");

            ticket.AssignedAgentId = agentId;

            ticket.Status = "In Progress";

            await _ticketRepository.UpdateAsync(ticket);

            if (previousAssignedAgentId != agentId)
            {
                await _ticketNotificationService.NotifyTicketAssignedAsync(ticket, agentId);
            }

            return true;
        }

        public async Task<bool> TransferTicketAsync(int ticketId, int departmentId)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                return false;

            EnsureTicketCanBeModified(ticket);

            var department = await _departmentRepository.GetByIdAsync(departmentId);

            if (department == null)
                throw new InvalidOperationException("Department not found.");

            if (ticket.DepartmentId == departmentId)
                throw new InvalidOperationException("Ticket is already assigned to this department.");

            var previousDepartmentId = ticket.DepartmentId;
            ticket.DepartmentId = departmentId;
            ticket.AssignedAgentId = null;
            ticket.Status = "Transferred";

            await _ticketRepository.UpdateAsync(ticket);
            await _ticketNotificationService.NotifyTicketTransferredAsync(
                ticket,
                previousDepartmentId,
                departmentId);

            return true;
        }

        public async Task<bool> EscalateTicketAsync(int ticketId, string reason)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                return false;

            EnsureTicketCanBeModified(ticket);

            if (string.IsNullOrWhiteSpace(reason))
                throw new ArgumentException("Escalation reason is required.");

            if (ticket.Status == "Escalated")
                throw new InvalidOperationException("Ticket is already escalated.");

            ticket.Status = "Escalated";

            await _ticketRepository.UpdateAsync(ticket);
            await _ticketNotificationService.NotifyTicketEscalatedAsync(ticket);

            return true;
        }

        public async Task DeleteAsync(int id)
        {
            var ticket = await _ticketRepository.GetByIdAsync(id);

            if (ticket != null)
            {
                await _ticketRepository.DeleteAsync(ticket);
            }
        }

        private async Task<int> GetRequiredDepartmentIdAsync(int userId, string role)
        {
            var currentUser = await _userRepository.GetByIdAsync(userId);

            if (currentUser == null)
                throw new UnauthorizedAccessException();

            if (currentUser.DepartmentId == null)
                throw new InvalidOperationException($"{role} does not have a department assigned.");

            return currentUser.DepartmentId.Value;
        }

        private static void EnsureTicketCanBeModified(TicketEntity ticket)
        {
            if (string.Equals(ticket.Status, "Closed", StringComparison.Ordinal))
                throw new InvalidOperationException(ClosedTicketModificationMessage);
        }
    }
}
