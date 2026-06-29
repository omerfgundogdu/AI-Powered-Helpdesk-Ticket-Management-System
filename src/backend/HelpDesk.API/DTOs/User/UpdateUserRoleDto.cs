using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.User
{
    public class UpdateUserRoleDto
    {
        [Required]
        [RegularExpression("^(User|Agent|Supervisor|Admin)$")]
        public string Role { get; set; } = string.Empty;
    }
}
