using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;
using HelpDesk.Core.Files;
using HelpDesk.API.DTOs.Common;
using Microsoft.AspNetCore.Mvc;
using HelpDesk.API.DTOs.Ticket;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace HelpDesk.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TicketsController : ControllerBase
    {
        private readonly ITicketService _ticketService;
        private readonly ITicketMessageService _ticketMessageService;

        private readonly IAIDepartmentSuggestionService _aiDepartmentSuggestionService;
        private readonly ITicketAuthorizationService _ticketAuthorizationService;

        public TicketsController(ITicketService ticketService, ITicketMessageService ticketMessageService, IAIDepartmentSuggestionService aiDepartmentSuggestionService, ITicketAuthorizationService ticketAuthorizationService)
        {
            _ticketService = ticketService;
            _ticketMessageService = ticketMessageService;
            _aiDepartmentSuggestionService = aiDepartmentSuggestionService;
            _ticketAuthorizationService = ticketAuthorizationService;
        }

        [Authorize]
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
            var role = User.FindFirst(ClaimTypes.Role)?.Value;

            if (string.IsNullOrWhiteSpace(role))
                return Forbid();

            if (role != "User" && role != "Agent" && role != "Supervisor" && role != "Admin")
                return Forbid();

            List<TicketEntity> tickets;

            try
            {
                tickets = await _ticketService.GetAllAsync(userId, role);
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized();
            }
            catch (InvalidOperationException exception) when (exception.Message == $"{role} does not have a department assigned.")
            {
                return BadRequest(exception.Message);
            }

            var result = tickets.Select(MapToGetTicketDto).ToList();

            return Ok(result);
        }

        [Authorize]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var ticket = await _ticketService.GetByIdAsync(id);

            if (ticket == null)
                return NotFound();

            if (!await CanViewTicketAsync(ticket))
                return Forbid();

            return Ok(MapToGetTicketDto(ticket));
        }

        [Authorize]
        [HttpPost("suggest-department")]
        public async Task<IActionResult> SuggestDepartment([FromBody] SuggestDepartmentRequestDto dto)
        {
            var suggestion = await _aiDepartmentSuggestionService
                .SuggestDepartmentAsync(dto.Title, dto.Description);

            var result = new SuggestDepartmentResponseDto
            {
                DepartmentId = suggestion.Department?.Id,
                DepartmentName = suggestion.Department?.Name,
                ConfidenceScore = suggestion.ConfidenceScore,
                Message = suggestion.Message,
                RequiresManualSelection = suggestion.RequiresManualSelection
            };

            return Ok(result);
        }

        [Authorize]
        [HttpPost]
        public async Task<IActionResult> Add([FromBody] CreateTicketDto dto)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized();

            var userId = int.Parse(userIdClaim);

            var ticket = await _ticketService.AddAsync(
                dto.Title,
                dto.Description,
                dto.Priority,
                userId,
                dto.DepartmentId);

            return Ok(MapToGetTicketDto(ticket));
        }

        [Authorize]
        [HttpPut]
        public async Task<IActionResult> Update([FromBody] UpdateTicketDto dto)
        {
            var existingTicket = await _ticketService.GetByIdAsync(dto.Id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanManageTicketAsync(existingTicket))
                return Forbid();

            var updatedTicket = await _ticketService.UpdateAsync(
                dto.Id,
                dto.Title,
                dto.Description,
                dto.Status,
                dto.Priority,
                dto.DepartmentId);

            if (updatedTicket == null)
                return NotFound();

            return Ok(MapToGetTicketDto(updatedTicket));

        }

        [Authorize]
        [HttpPost("{id}/assign")]
        public async Task<IActionResult> AssignTicket(int id, [FromBody] AssignTicketDto dto)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanManageTicketAsync(existingTicket))
                return Forbid();

            var updated = await _ticketService.AssignTicketAsync(id, dto.AgentId);

            if (!updated)
                return NotFound();

            var updatedTicket = await _ticketService.GetByIdAsync(id);

            if (updatedTicket == null)
                return NotFound();

            return Ok(MapToGetTicketDto(updatedTicket));
        }

        [Authorize]
        [HttpPost("{id}/transfer")]
        public async Task<IActionResult> TransferTicket(int id, [FromBody] TransferTicketDto dto)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanManageTicketAsync(existingTicket))
                return Forbid();

            var updated = await _ticketService.TransferTicketAsync(id, dto.DepartmentId);

            if (!updated)
                return NotFound();

            var updatedTicket = await _ticketService.GetByIdAsync(id);

            if (updatedTicket == null)
                return NotFound();

            return Ok(MapToGetTicketDto(updatedTicket));
        }

        [Authorize]
        [HttpPost("{id}/take-ownership")]
        public async Task<IActionResult> TakeOwnership(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);

            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanViewTicketAsync(existingTicket))
                return Forbid();

            var updatedTicket = await _ticketService.TakeOwnershipAsync(id, userId);

            if (updatedTicket == null)
                return NotFound();

            return Ok(MapToGetTicketDto(updatedTicket));
        }

        [Authorize]
        [HttpPost("{id}/escalate")]
        public async Task<IActionResult> EscalateTicket(int id, [FromBody] EscalateTicketDto dto)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanManageTicketAsync(existingTicket))
                return Forbid();

            var updated = await _ticketService.EscalateTicketAsync(id, dto.Reason);

            if (!updated)
                return NotFound();

            var updatedTicket = await _ticketService.GetByIdAsync(id);

            if (updatedTicket == null)
                return NotFound();

            return Ok(MapToGetTicketDto(updatedTicket));
        }

        [Authorize]
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateTicketStatusDto dto)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanManageTicketAsync(existingTicket))
                return Forbid();

            var updated = await _ticketService.UpdateStatusAsync(id, dto.Status);

            if (!updated)
                return NotFound();

            var updatedTicket = await _ticketService.GetByIdAsync(id);

            if (updatedTicket == null)
                return NotFound();

            return Ok(MapToGetTicketDto(updatedTicket));
        }

        [Authorize]
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanManageTicketAsync(existingTicket))
                return Forbid();

            await _ticketService.DeleteAsync(id);
            return Ok("Ticket deleted successfully.");
        }

        [Authorize]
        [Consumes("multipart/form-data")]
        [HttpPost("{id}/messages")]
        public async Task<IActionResult> AddMessage(int id, [FromForm] CreateTicketMessageDto dto)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            var userId = GetCurrentUserId();

            if (!await CanViewTicketAsync(existingTicket))
                return Forbid();

            using var attachmentStream = dto.Attachment?.OpenReadStream();

            var attachment = attachmentStream == null || dto.Attachment == null
                ? null
                : new FileUploadRequest
                {
                    FileName = dto.Attachment.FileName,
                    ContentType = dto.Attachment.ContentType,
                    Length = dto.Attachment.Length,
                    Content = attachmentStream
                };

            try
            {
                await _ticketMessageService.AddAsync(id, userId, dto.Content, attachment);
            }
            catch (UnauthorizedAccessException exception)
            {
                return StatusCode(403, new MessageResponseDto
                {
                    Message = exception.Message
                });
            }
            catch (ArgumentException exception)
            {
                return BadRequest(new MessageResponseDto
                {
                    Message = exception.Message
                });
            }
            catch (InvalidOperationException exception)
            {
                return BadRequest(new MessageResponseDto
                {
                    Message = exception.Message
                });
            }

            return Ok("Message added successfully.");
        }

        [Authorize]
        [HttpGet("{id}/messages")]
        public async Task<IActionResult> GetMessages(int id)
        {
            var existingTicket = await _ticketService.GetByIdAsync(id);

            if (existingTicket == null)
                return NotFound();

            if (!await CanViewTicketAsync(existingTicket))
                return Forbid();

            var messages = await _ticketMessageService.GetByTicketIdAsync(id);

            var result = messages.Select(m => new GetTicketMessageDto
            {
                Id = m.Id,
                Content = m.Content,
                UserName = m.User.Name,
                SenderRole = m.User.Role,
                SenderDepartmentName = m.User.Department?.Name,
                CreatedDate = m.CreatedDate,
                AttachmentFileName = m.AttachmentFileName,
                AttachmentContentType = m.AttachmentContentType,
                AttachmentUrl = string.IsNullOrWhiteSpace(m.AttachmentFilePath)
                    ? null
                    : Url.Content($"~{m.AttachmentFilePath}")
            }).ToList();

            return Ok(result);
        }

        private int GetCurrentUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        }

        private string? GetCurrentUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value;
        }

        private async Task<bool> CanViewTicketAsync(TicketEntity ticket)
        {
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(role))
                return false;

            return await _ticketAuthorizationService
                .CanViewTicketAsync(ticket, GetCurrentUserId(), role);
        }

        private async Task<bool> CanManageTicketAsync(TicketEntity ticket)
        {
            var role = GetCurrentUserRole();

            if (string.IsNullOrWhiteSpace(role))
                return false;

            return await _ticketAuthorizationService
                .CanManageTicketAsync(ticket, GetCurrentUserId(), role);
        }

        private static GetTicketDto MapToGetTicketDto(TicketEntity ticket)
        {
            return new GetTicketDto
            {
                Id = ticket.Id,
                Title = ticket.Title,
                Description = ticket.Description,
                Status = ticket.Status,
                Priority = ticket.Priority,
                UserId = ticket.UserId,
                UserName = ticket.User?.Name ?? string.Empty,
                UserEmail = ticket.User?.Email ?? string.Empty,
                AssignedAgentId = ticket.AssignedAgentId,
                AssignedAgentName = ticket.AssignedAgent?.Name ?? string.Empty,
                AssignedAgentEmail = ticket.AssignedAgent?.Email ?? string.Empty,
                DepartmentId = ticket.DepartmentId,
                CreatedDate = ticket.CreatedDate
            };
        }
    }
}
