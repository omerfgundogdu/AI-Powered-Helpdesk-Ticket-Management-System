namespace HelpDesk.API.DTOs.Ticket
{
    public class SuggestDepartmentResponseDto
    {
        public int? DepartmentId { get; set; }
        public string? DepartmentName { get; set; }
        public int ConfidenceScore { get; set; }
        public string Message { get; set; } = string.Empty;
        public bool RequiresManualSelection { get; set; }
    }
}
