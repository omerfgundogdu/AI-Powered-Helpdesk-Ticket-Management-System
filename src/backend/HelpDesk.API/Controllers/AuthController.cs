using HelpDesk.API.DTOs.Auth;
using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.API.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("register")]
        public async Task<ActionResult<RegisterResponseDto>> Register([FromBody] RegisterDto dto)
        {
            var user = await _authService.RegisterAsync(dto.Name, dto.Email, dto.Password);
            return Ok(MapToRegisterResponseDto(user));
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var result = await _authService.LoginAsync(dto.Email, dto.Password);

            if (result == null)
                return Unauthorized("Invalid email or password");

            return Ok(result);
        }

        private static RegisterResponseDto MapToRegisterResponseDto(UserEntity user)
        {
            return new RegisterResponseDto
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role
            };
        }
    }
}
