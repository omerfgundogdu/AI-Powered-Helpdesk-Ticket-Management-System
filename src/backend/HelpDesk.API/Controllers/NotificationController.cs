using System.Security.Claims;
using HelpDesk.API.DTOs.Notification;
using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.API.Controllers
{
    [Route("api/notifications")]
    [ApiController]
    [Authorize]
    public class NotificationController : ControllerBase
    {
        private readonly INotificationService _notificationService;

        public NotificationController(INotificationService notificationService)
        {
            _notificationService = notificationService;
        }

        [HttpGet]
        public async Task<ActionResult<List<GetNotificationDto>>> GetUserNotifications()
        {
            var notifications = await _notificationService
                .GetUserNotificationsAsync(GetCurrentUserId());

            var result = notifications.Select(MapToGetNotificationDto).ToList();

            return Ok(result);
        }

        [HttpGet("unread-count")]
        public async Task<ActionResult<GetUnreadNotificationCountDto>> GetUnreadCount()
        {
            var count = await _notificationService
                .GetUnreadCountAsync(GetCurrentUserId());

            return Ok(new GetUnreadNotificationCountDto
            {
                Count = count
            });
        }

        [HttpPatch("{id}/read")]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var updated = await _notificationService
                .MarkAsReadAsync(id, GetCurrentUserId());

            if (!updated)
                return NotFound();

            return Ok("Notification marked as read.");
        }

        private int GetCurrentUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        }

        private static GetNotificationDto MapToGetNotificationDto(NotificationEntity notification)
        {
            return new GetNotificationDto
            {
                Id = notification.Id,
                Title = notification.Title,
                Message = notification.Message,
                TicketId = notification.TicketId,
                RelatedTicketId = notification.TicketId,
                Type = GetNotificationType(notification.Title),
                IsRead = notification.IsRead,
                CreatedDate = notification.CreatedDate
            };
        }

        private static string GetNotificationType(string title)
        {
            if (title.Contains("reply", StringComparison.OrdinalIgnoreCase))
                return "replies";

            if (title.Contains("escalat", StringComparison.OrdinalIgnoreCase))
                return "escalations";

            if (title.Equals("New Ticket Created", StringComparison.OrdinalIgnoreCase) ||
                title.Contains("assign", StringComparison.OrdinalIgnoreCase) ||
                title.Contains("transfer", StringComparison.OrdinalIgnoreCase))
            {
                return "assignments";
            }

            return "system";
        }
    }
}
