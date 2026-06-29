using HelpDesk.API.DTOs.User;

namespace HelpDesk.API.DTOs.Supervisor
{
    public class GetSupervisorTeamDto
    {
        public int DepartmentId { get; set; }
        public string DepartmentName { get; set; } = string.Empty;
        public List<GetUserDto> Agents { get; set; } = new();
    }
}
