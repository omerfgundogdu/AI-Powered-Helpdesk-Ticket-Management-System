using HelpDesk.Core.Entities;

namespace HelpDesk.DataAccess.Repositories.Abstract
{
    public interface INotificationRepository
    {
        Task<List<NotificationEntity>> GetUserNotificationsAsync(int userId);
        Task<int> GetUnreadCountAsync(int userId);
        Task AddAsync(NotificationEntity notification);
        Task<NotificationEntity?> MarkAsReadAsync(int notificationId, int userId);
    }
}
