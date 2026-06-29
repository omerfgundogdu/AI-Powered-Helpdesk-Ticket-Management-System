using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using HelpDesk.API.DTOs.User;

namespace HelpDesk.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class UserController : ControllerBase
    {
        private readonly IUserService _userService;

        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<ActionResult<List<GetUserDto>>> GetAll()
        {
            var users = await _userService.GetAllAsync();
            var userDtos = users.Select(MapToGetUserDto).ToList();

            return Ok(userDtos);
        }

        [HttpPut("{id}/role")]
        public async Task<ActionResult<GetUserDto>> UpdateRole(int id, [FromBody] UpdateUserRoleDto dto)
        {
            var user = await _userService.UpdateRoleAsync(id, dto.Role);

            if (user == null)
                return NotFound();

            return Ok(MapToGetUserDto(user));
        }

        [HttpPut("{id}/department")]
        public async Task<ActionResult<GetUserDto>> UpdateDepartment(int id, [FromBody] UpdateUserDepartmentDto dto)
        {
            var user = await _userService.UpdateDepartmentAsync(id, dto.DepartmentId);

            if (user == null)
                return NotFound();

            return Ok(MapToGetUserDto(user));
        }

        private static GetUserDto MapToGetUserDto(UserEntity user)
        {
            return new GetUserDto
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role,
                DepartmentId = user.DepartmentId
            };
        }
    }
}
