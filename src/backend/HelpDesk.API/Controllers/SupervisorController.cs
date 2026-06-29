using System.Security.Claims;
using HelpDesk.API.DTOs.Supervisor;
using HelpDesk.API.DTOs.User;
using HelpDesk.Business.Services.Abstract;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.API.Controllers
{
    [Route("api/supervisor")]
    [ApiController]
    [Authorize(Roles = "Supervisor")]
    public class SupervisorController : ControllerBase
    {
        private readonly IUserService _userService;
        private readonly IDepartmentService _departmentService;

        public SupervisorController(
            IUserService userService,
            IDepartmentService departmentService)
        {
            _userService = userService;
            _departmentService = departmentService;
        }

        [HttpGet("department-team")]
        public async Task<ActionResult<GetSupervisorTeamDto>> GetDepartmentTeam()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out var supervisorId))
                return Unauthorized();

            var supervisor = await _userService.GetByIdAsync(supervisorId);

            if (supervisor == null)
                return Unauthorized();

            if (supervisor.DepartmentId == null)
                return BadRequest("Supervisor does not have a department assigned.");

            var department = await _departmentService.GetByIdAsync(supervisor.DepartmentId.Value);

            if (department == null)
                return NotFound("Supervisor department was not found.");

            var users = await _userService.GetAllAsync();
            var agents = users
                .Where(user =>
                    user.Role == "Agent" &&
                    user.DepartmentId == supervisor.DepartmentId)
                .OrderBy(user => user.Name)
                .Select(user => new GetUserDto
                {
                    Id = user.Id,
                    Name = user.Name,
                    Email = user.Email,
                    Role = user.Role,
                    DepartmentId = user.DepartmentId
                })
                .ToList();

            return Ok(new GetSupervisorTeamDto
            {
                DepartmentId = department.Id,
                DepartmentName = department.Name,
                Agents = agents
            });
        }
    }
}
