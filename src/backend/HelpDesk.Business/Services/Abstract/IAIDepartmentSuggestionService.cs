using HelpDesk.Business.Models;
using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface IAIDepartmentSuggestionService
    {
        Task<DepartmentSuggestionResult> SuggestDepartmentAsync(string? title, string description);
    }
}
