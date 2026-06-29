using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Repositories.Abstract;

namespace HelpDesk.Business.Services.Concrete
{
    public class NotificationService : INotificationService
    {
        private readonly INotificationRepository _notificationRepository;
        private readonly IUserRepository _userRepository;

        public NotificationService(
            INotificationRepository notificationRepository,
            IUserRepository userRepository)
        {
            _notificationRepository = notificationRepository;
            _userRepository = userRepository;
        }

        public async Task CreateNotificationAsync(int userId, int? ticketId, string title, string message)
        {
            if (userId <= 0)
                return;

            if (string.IsNullOrWhiteSpace(title))
                throw new ArgumentException("Notification title is required.");

            if (string.IsNullOrWhiteSpace(message))
                throw new ArgumentException("Notification message is required.");

            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null || user.Role == "Admin")
                return;

            var notification = new NotificationEntity
            {
                UserId = userId,
                TicketId = ticketId,
                Title = title,
                Message = message,
                CreatedDate = DateTime.UtcNow
            };

            await _notificationRepository.AddAsync(notification);
        }

        public async Task CreateNotificationsAsync(
            IEnumerable<int> userIds,
            int? ticketId,
            string title,
            string message)
        {
            if (userIds == null)
                return;

            foreach (var userId in userIds.Distinct())
            {
                await CreateNotificationAsync(userId, ticketId, title, message);
            }
        }

        public async Task<bool> MarkAsReadAsync(int notificationId, int userId)
        {
            if (notificationId <= 0)
                return false;

            var notification = await _notificationRepository
                .MarkAsReadAsync(notificationId, userId);

            return notification != null;
        }

        public async Task<List<NotificationEntity>> GetUserNotificationsAsync(int userId)
        {
            return await _notificationRepository.GetUserNotificationsAsync(userId);
        }

        public async Task<int> GetUnreadCountAsync(int userId)
        {
            return await _notificationRepository.GetUnreadCountAsync(userId);
        }
    }
}
