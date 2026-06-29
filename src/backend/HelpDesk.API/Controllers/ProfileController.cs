using System.Security.Claims;
using HelpDesk.API.DTOs.Common;
using HelpDesk.API.DTOs.Profile;
using HelpDesk.Business.Models;
using HelpDesk.Business.Services.Abstract;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.API.Controllers
{
    [Route("api/profile")]
    [ApiController]
    [Authorize]
    public class ProfileController : ControllerBase
    {
        private readonly IUserService _userService;

        public ProfileController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpGet]
        public async Task<ActionResult<GetProfileDto>> Get()
        {
            var profile = await _userService.GetProfileAsync(GetCurrentUserId());

            if (profile == null)
                return NotFound();

            return Ok(MapToProfileDto(profile));
        }

        [HttpPut("password")]
        public async Task<ActionResult<MessageResponseDto>> ChangePassword(
            [FromBody] ChangePasswordDto dto)
        {
            try
            {
                var updated = await _userService.ChangePasswordAsync(
                    GetCurrentUserId(),
                    dto.CurrentPassword,
                    dto.NewPassword,
                    dto.ConfirmNewPassword);

                if (!updated)
                    return NotFound();

                return Ok(new MessageResponseDto
                {
                    Message = "Password changed successfully."
                });
            }
            catch (ArgumentException exception)
            {
                return BadRequest(exception.Message);
            }
            catch (InvalidOperationException exception)
            {
                return BadRequest(exception.Message);
            }
        }

        private int GetCurrentUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        }

        private static GetProfileDto MapToProfileDto(UserDetailsResult profile)
        {
            return new GetProfileDto
            {
                Id = profile.Id,
                Name = profile.Name,
                Email = profile.Email,
                Role = profile.Role,
                DepartmentId = profile.DepartmentId,
                DepartmentName = profile.DepartmentName
            };
        }
    }
}
