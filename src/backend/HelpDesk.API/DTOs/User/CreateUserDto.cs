using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.User
{
    public class CreateUserDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        [MaxLength(100)]
        public string Password { get; set; } = string.Empty;

        [Required]
        [RegularExpression(
            "^(User|Agent|Supervisor|Admin)$",
            ErrorMessage = "Role must be User, Agent, Supervisor, or Admin.")]
        public string Role { get; set; } = string.Empty;

        public int? DepartmentId { get; set; }
    }
}
