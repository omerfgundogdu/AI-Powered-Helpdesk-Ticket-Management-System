using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using HelpDesk.Core.Files;
using HelpDesk.DataAccess.Repositories.Abstract;

namespace HelpDesk.Business.Services.Concrete
{
    public class TicketMessageService : ITicketMessageService
    {
        private const string AgentOwnershipRequiredMessage =
            "You must take ownership before replying to this ticket.";
        private const string ClosedTicketModificationMessage =
            "Closed tickets cannot be modified.";
        private const string NewReplyReceivedTitle = "New Reply Received";
        private const string NewReplyTitle = "New Reply";

        private readonly ITicketMessageRepository _ticketMessageRepository;
        private readonly IFileStorageService _fileStorageService;
        private readonly ITicketRepository _ticketRepository;
        private readonly IUserRepository _userRepository;
        private readonly INotificationService _notificationService;

        public TicketMessageService(
            ITicketMessageRepository ticketMessageRepository,
            IFileStorageService fileStorageService,
            ITicketRepository ticketRepository,
            IUserRepository userRepository,
            INotificationService notificationService)
        {
            _ticketMessageRepository = ticketMessageRepository;
            _fileStorageService = fileStorageService;
            _ticketRepository = ticketRepository;
            _userRepository = userRepository;
            _notificationService = notificationService;
        }

        public async Task<TicketMessageEntity> AddAsync(int ticketId, int userId, string content, FileUploadRequest? attachment = null)
        {
            var ticket = await _ticketRepository.GetByIdAsync(ticketId);

            if (ticket == null)
                throw new InvalidOperationException("Ticket not found.");

            EnsureTicketCanBeModified(ticket);

            if (string.IsNullOrWhiteSpace(content))
                throw new ArgumentException("Message content is required.");

            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null)
                throw new InvalidOperationException("User not found.");

            EnsureCanReply(ticket, user);

            StoredFileMetadata? storedAttachment = null;

            if (attachment != null)
            {
                storedAttachment = await _fileStorageService
                    .SaveTicketMessageAttachmentAsync(attachment);
            }

            var message = new TicketMessageEntity
            {
                TicketId = ticketId,
                UserId = userId,
                Content = content,
                AttachmentFileName = storedAttachment?.FileName,
                AttachmentFilePath = storedAttachment?.FilePath,
                AttachmentContentType = storedAttachment?.ContentType,
                CreatedDate = DateTime.UtcNow
            };

            await _ticketMessageRepository.AddAsync(message);
            await CreateReplyNotificationsAsync(ticket, user);

            return message;
        }

        public async Task<List<TicketMessageEntity>> GetByTicketIdAsync(int ticketId)
        {
            return await _ticketMessageRepository.GetByTicketIdAsync(ticketId);
        }

        private async Task CreateReplyNotificationsAsync(TicketEntity ticket, UserEntity user)
        {
            var recipientIds = new HashSet<int>();

            if (ticket.UserId == user.Id)
            {
                if (ticket.AssignedAgentId != null)
                {
                    recipientIds.Add(ticket.AssignedAgentId.Value);
                }
                else
                {
                    var departmentAgents = await GetDepartmentRecipientIdsAsync(
                        ticket.DepartmentId,
                        includeAgents: true,
                        includeSupervisors: false);

                    foreach (var recipientId in departmentAgents)
                    {
                        recipientIds.Add(recipientId);
                    }
                }

                if (ticket.Status == "Escalated")
                {
                    var supervisors = await GetDepartmentRecipientIdsAsync(
                        ticket.DepartmentId,
                        includeAgents: false,
                        includeSupervisors: true);

                    foreach (var recipientId in supervisors)
                    {
                        recipientIds.Add(recipientId);
                    }
                }

                await _notificationService.CreateNotificationsAsync(
                    recipientIds,
                    ticket.Id,
                    NewReplyReceivedTitle,
                    $"A user replied to ticket #{ticket.Id}.");

                return;
            }

            if (user.Role == "Agent")
            {
                await _notificationService.CreateNotificationAsync(
                    ticket.UserId,
                    ticket.Id,
                    NewReplyTitle,
                    "An agent replied to your ticket.");

                return;
            }

            if (user.Role == "Supervisor")
            {
                recipientIds.Add(ticket.UserId);

                if (ticket.AssignedAgentId.HasValue && ticket.AssignedAgentId.Value != user.Id)
                {
                    recipientIds.Add(ticket.AssignedAgentId.Value);
                }

                await _notificationService.CreateNotificationsAsync(
                    recipientIds,
                    ticket.Id,
                    NewReplyTitle,
                    $"A supervisor replied to ticket #{ticket.Id}.");
            }
        }

        private async Task<IReadOnlyCollection<int>> GetDepartmentRecipientIdsAsync(
            int departmentId,
            bool includeAgents,
            bool includeSupervisors)
        {
            var users = await _userRepository.GetAllAsync();

            return users
                .Where(currentUser =>
                    currentUser.DepartmentId == departmentId &&
                    ((includeAgents && currentUser.Role == "Agent") ||
                     (includeSupervisors && currentUser.Role == "Supervisor")))
                .Select(currentUser => currentUser.Id)
                .Distinct()
                .ToArray();
        }

        private static void EnsureCanReply(TicketEntity ticket, UserEntity user)
        {
            if (user.Role == "Admin")
                throw new UnauthorizedAccessException("Admin users cannot reply to tickets.");

            if (user.Role == "User")
            {
                if (ticket.UserId != user.Id)
                    throw new UnauthorizedAccessException("You can only reply to tickets you created.");

                return;
            }

            if (user.Role == "Agent")
            {
                if (ticket.AssignedAgentId != user.Id)
                    throw new UnauthorizedAccessException(AgentOwnershipRequiredMessage);

                return;
            }

            if (user.Role == "Supervisor")
            {
                if (user.DepartmentId == null || ticket.DepartmentId != user.DepartmentId.Value)
                    throw new UnauthorizedAccessException("You can only reply to tickets in your department.");

                return;
            }

            throw new UnauthorizedAccessException("You do not have permission to reply to this ticket.");
        }

        private static void EnsureTicketCanBeModified(TicketEntity ticket)
        {
            if (string.Equals(ticket.Status, "Closed", StringComparison.Ordinal))
                throw new InvalidOperationException(ClosedTicketModificationMessage);
        }
    }
}
