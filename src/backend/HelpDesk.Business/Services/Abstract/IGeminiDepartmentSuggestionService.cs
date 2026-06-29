namespace HelpDesk.Business.Services.Abstract
{
    public interface IGeminiDepartmentSuggestionService
    {
        Task<string?> SuggestDepartmentNameAsync(string? title, string description);
    }
}
