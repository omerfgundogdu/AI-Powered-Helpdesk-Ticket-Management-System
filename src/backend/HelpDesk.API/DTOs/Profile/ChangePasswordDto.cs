using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Profile
{
    public class ChangePasswordDto
    {
        [Required]
        public string CurrentPassword { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        [MaxLength(100)]
        public string NewPassword { get; set; } = string.Empty;

        [Required]
        [Compare(
            nameof(NewPassword),
            ErrorMessage = "New password and confirmation must match.")]
        public string ConfirmNewPassword { get; set; } = string.Empty;
    }
}
