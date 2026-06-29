using HelpDesk.API.DTOs.Common;
using HelpDesk.API.DTOs.User;
using HelpDesk.Business.Services.Abstract;
using HelpDesk.Business.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.API.Controllers
{
    [Route("api/users")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class UsersController : ControllerBase
    {
        private readonly IUserService _userService;

        public UsersController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost]
        public async Task<ActionResult<GetUserDto>> Create([FromBody] CreateUserDto dto)
        {
            try
            {
                var user = await _userService.CreateAsync(
                    dto.Name,
                    dto.Email,
                    dto.Password,
                    dto.Role,
                    dto.DepartmentId);

                return Ok(MapToGetUserDto(user));
            }
            catch (ArgumentException exception)
            {
                return BadRequest(exception.Message);
            }
            catch (InvalidOperationException exception)
            {
                return Conflict(exception.Message);
            }
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<GetUserDto>> Update(
            int id,
            [FromBody] UpdateUserDto dto)
        {
            try
            {
                var user = await _userService.UpdateAsync(
                    id,
                    dto.Name,
                    dto.Email,
                    dto.Role,
                    dto.DepartmentId);

                if (user == null)
                    return NotFound();

                return Ok(MapToGetUserDto(user));
            }
            catch (ArgumentException exception)
            {
                return BadRequest(exception.Message);
            }
            catch (InvalidOperationException exception)
            {
                return Conflict(exception.Message);
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult<MessageResponseDto>> Delete(int id)
        {
            try
            {
                var deleted = await _userService.DeleteAsync(id);

                if (!deleted)
                    return NotFound();

                return Ok(new MessageResponseDto
                {
                    Message = "User deleted successfully."
                });
            }
            catch (InvalidOperationException exception)
            {
                return Conflict(exception.Message);
            }
        }

        private static GetUserDto MapToGetUserDto(UserDetailsResult user)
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
