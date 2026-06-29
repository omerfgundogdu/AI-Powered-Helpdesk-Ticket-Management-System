using System.Net.Http.Json;
using System.Text.Json;
using HelpDesk.Business.Services.Abstract;
using Microsoft.Extensions.Configuration;

namespace HelpDesk.Business.Services.Concrete
{
    public class GeminiDepartmentSuggestionService : IGeminiDepartmentSuggestionService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public GeminiDepartmentSuggestionService(
            HttpClient httpClient,
            IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task<string?> SuggestDepartmentNameAsync(string? title, string description)
        {
            var apiKey = _configuration["Gemini:ApiKey"];
            var baseUrl = _configuration["Gemini:BaseUrl"];
            var model = _configuration["Gemini:Model"];


            if (string.IsNullOrWhiteSpace(apiKey) ||
                string.IsNullOrWhiteSpace(baseUrl) ||
                string.IsNullOrWhiteSpace(model))
                return null;

            var prompt =
                $"""
                You are a department classification assistant for a helpdesk system.

                Available departments:
                - IT
                - HR
                - Finance
                - Operations

                Analyze the helpdesk ticket and return only one department name.
                Do not guess.
                If the request is unclear, random, meaningless, unrelated, or you are not confident, return MANUAL.
                Never default to IT.
                Only suggest a department when there is a clear reason based on the ticket content.
                Return MANUAL in that case.
                Do not explain.
                Do not return JSON.
                Return exactly one of these values: IT, HR, Finance, Operations, MANUAL.

                Ticket title:
                {title}

                Ticket description:
                {description}
                """;

            var request = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[]
                        {
                            new { text = prompt }
                        }
                    }
                }
            };

            var requestUrl = $"{baseUrl}/{model}:generateContent?key={apiKey}";

            try
            {
                var response = await _httpClient.PostAsJsonAsync(requestUrl, request);

                if (!response.IsSuccessStatusCode)
                    return null;

                using var json = await JsonDocument.ParseAsync(
                    await response.Content.ReadAsStreamAsync());

                var text = json.RootElement
                    .GetProperty("candidates")[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();

                return NormalizeDepartmentName(text);
            }
            catch
            {
                return null;
            }
        }

        private static string? NormalizeDepartmentName(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
                return null;

            value = value.Trim().Trim('.', ':').ToUpperInvariant();

            var allowedDepartments = new[]
            {
                "IT",
                "HR",
                "Finance",
                "Operations",
                "MANUAL"
            };

            return allowedDepartments.FirstOrDefault(department =>
                department.Equals(value, StringComparison.OrdinalIgnoreCase));
        }
    }
}
