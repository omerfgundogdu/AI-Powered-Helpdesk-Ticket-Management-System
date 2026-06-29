using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.Department
{
    public class UpdateDepartmentDto
    {
        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;
    }
}
