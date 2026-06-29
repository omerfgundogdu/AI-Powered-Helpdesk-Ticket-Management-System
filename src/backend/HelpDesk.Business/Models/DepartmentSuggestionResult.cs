using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Models
{
    public class DepartmentSuggestionResult
    {
        public DepartmentEntity? Department { get; set; }
        public int ConfidenceScore { get; set; }
        public string Message { get; set; } = string.Empty;
        public bool RequiresManualSelection { get; set; }
    }
}
