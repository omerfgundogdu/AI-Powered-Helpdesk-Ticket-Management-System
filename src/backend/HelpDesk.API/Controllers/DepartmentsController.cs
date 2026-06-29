using HelpDesk.API.DTOs.Common;
using HelpDesk.API.DTOs.Department;
using HelpDesk.Business.Services.Abstract;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HelpDesk.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DepartmentsController : ControllerBase
    {
        private readonly IDepartmentService _departmentService;

        public DepartmentsController(IDepartmentService departmentService)
        {
            _departmentService = departmentService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var departments = await _departmentService.GetAllAsync();

            var result = departments.Select(department => new GetDepartmentDto
            {
                Id = department.Id,
                Name = department.Name
            }).ToList();

            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<GetDepartmentDto>> Create(
            [FromBody] CreateDepartmentDto dto)
        {
            try
            {
                var department = await _departmentService.CreateAsync(dto.Name);

                return Ok(MapToGetDepartmentDto(department));
            }
            catch (InvalidOperationException exception)
            {
                return Conflict(exception.Message);
            }
            catch (ArgumentException exception)
            {
                return BadRequest(exception.Message);
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<GetDepartmentDto>> Update(
            int id,
            [FromBody] UpdateDepartmentDto dto)
        {
            try
            {
                var department = await _departmentService.UpdateAsync(id, dto.Name);

                if (department == null)
                    return NotFound();

                return Ok(MapToGetDepartmentDto(department));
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
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<MessageResponseDto>> Delete(int id)
        {
            try
            {
                var deleted = await _departmentService.DeleteAsync(id);

                if (!deleted)
                    return NotFound();

                return Ok(new MessageResponseDto
                {
                    Message = "Department deleted successfully."
                });
            }
            catch (InvalidOperationException exception)
            {
                return Conflict(exception.Message);
            }
        }

        private static GetDepartmentDto MapToGetDepartmentDto(
            HelpDesk.Business.Models.DepartmentDetailsResult department)
        {
            return new GetDepartmentDto
            {
                Id = department.Id,
                Name = department.Name
            };
        }
    }
}
