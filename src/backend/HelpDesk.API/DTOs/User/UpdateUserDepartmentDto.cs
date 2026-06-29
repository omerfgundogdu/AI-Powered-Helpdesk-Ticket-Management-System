using System.ComponentModel.DataAnnotations;

namespace HelpDesk.API.DTOs.User
{
    public class UpdateUserDepartmentDto
    {
        [Range(1, int.MaxValue)]
        public int DepartmentId { get; set; }
    }
}
