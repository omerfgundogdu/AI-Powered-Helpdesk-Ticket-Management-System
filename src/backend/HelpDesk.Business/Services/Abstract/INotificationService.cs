using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface INotificationService
    {
        Task CreateNotificationAsync(int userId, int? ticketId, string title, string message);
        Task CreateNotificationsAsync(IEnumerable<int> userIds, int? ticketId, string title, string message);
        Task<bool> MarkAsReadAsync(int notificationId, int userId);
        Task<List<NotificationEntity>> GetUserNotificationsAsync(int userId);
        Task<int> GetUnreadCountAsync(int userId);
    }
}
