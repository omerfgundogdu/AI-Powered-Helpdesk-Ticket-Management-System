using System.Globalization;
using System.Text;
using HelpDesk.Business.Models;
using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Concrete
{
    public class AIDepartmentSuggestionService : IAIDepartmentSuggestionService
    {
        private const string ManualSelectionMessage =
            "AI could not confidently determine the department. Please choose manually.";

        private static readonly Dictionary<string, Dictionary<string, int>> DepartmentKeywords = new()
        {
            ["IT"] = new()
            {
                ["vpn"] = 6,
                ["login"] = 5,
                ["password"] = 5,
                ["computer"] = 4,
                ["laptop"] = 4,
                ["software"] = 4,
                ["hardware"] = 4,
                ["network"] = 4,
                ["printer"] = 4,
                ["email"] = 4,
                ["internet"] = 4,
                ["device"] = 4,
                ["server"] = 4,
                ["system"] = 4,
                ["mail"] = 4,
                ["bilgisayar"] = 4,
                ["dizustu"] = 4,
                ["notebook"] = 4,
                ["wifi"] = 4,
                ["sifre"] = 5,
                ["eposta"] = 4,
                ["sunucu"] = 4,
                ["yazilim"] = 4,
                ["donanim"] = 4,
                ["yazici"] = 4,
                ["cihaz"] = 4
            },
            ["HR"] = new()
            {
                ["leave"] = 5,
                ["vacation"] = 5,
                ["payroll"] = 5,
                ["employee"] = 4,
                ["hiring"] = 4,
                ["onboarding"] = 4,
                ["contract"] = 4,
                ["attendance"] = 4,
                ["permission"] = 4,
                ["izin"] = 5,
                ["tatil"] = 4,
                ["bordro"] = 5,
                ["personel"] = 4,
                ["calisan"] = 4,
                ["ise alim"] = 4,
                ["ise giris"] = 4,
                ["sozlesme"] = 4,
                ["devam"] = 3
            },
            ["Finance"] = new()
            {
                ["invoice"] = 5,
                ["payment"] = 5,
                ["salary"] = 4,
                ["reimbursement"] = 5,
                ["expense"] = 4,
                ["budget"] = 4,
                ["accounting"] = 5,
                ["tax"] = 5,
                ["invoice issue"] = 5,
                ["fatura"] = 5,
                ["odeme"] = 5,
                ["maas"] = 4,
                ["masraf"] = 4,
                ["butce"] = 4,
                ["muhasebe"] = 5,
                ["vergi"] = 5,
                ["geri odeme"] = 5
            },
            ["Operations"] = new()
            {
                ["facility"] = 4,
                ["office"] = 3,
                ["equipment"] = 3,
                ["supply"] = 4,
                ["maintenance"] = 5,
                ["logistics"] = 5,
                ["cleaning"] = 5,
                ["access card"] = 5,
                ["facilities"] = 4,
                ["office cleaning"] = 6,
                ["maintenance request"] = 5,
                ["facility issue"] = 4,
                ["ofis"] = 3,
                ["ekipman"] = 3,
                ["malzeme"] = 4,
                ["bakim"] = 5,
                ["lojistik"] = 5,
                ["temizlik"] = 5,
                ["giris karti"] = 5,
                ["kart"] = 3
            }
        };

        private static readonly string[] GeneralHelpdeskKeywords =
        {
            "issue",
            "problem",
            "error",
            "request",
            "help",
            "support",
            "unable",
            "cannot",
            "can't",
            "blocked",
            "wrong",
            "approval",
            "connect",
            "connection",
            "access",
            "down",
            "broken",
            "failed",
            "not working",
            "ariza",
            "sorun",
            "hata",
            "talep",
            "destek",
            "onay",
            "baglanti",
            "calismiyor",
            "yardim"
        };

        private static readonly HashSet<string> StopWords = new(StringComparer.OrdinalIgnoreCase)
        {
            "a",
            "an",
            "and",
            "are",
            "be",
            "for",
            "i",
            "i'm",
            "im",
            "is",
            "it",
            "me",
            "my",
            "need",
            "of",
            "on",
            "please",
            "the",
            "to",
            "with",
            "bir",
            "bu",
            "icin",
            "ile",
            "lutfen",
            "ve",
            "ya",
            "yada"
        };

        private static readonly Dictionary<string, string[]> DepartmentAliases = new()
        {
            ["IT"] = ["it", "information technology", "technology", "tech support"],
            ["HR"] = ["hr", "human resources", "people operations"],
            ["Finance"] = ["finance", "accounting", "finans", "muhasebe"],
            ["Operations"] = ["operations", "facility", "facilities", "office operations", "operasyon"]
        };

        private readonly IDepartmentService _departmentService;
        private readonly IGeminiDepartmentSuggestionService _geminiDepartmentSuggestionService;

        public AIDepartmentSuggestionService(
            IDepartmentService departmentService,
            IGeminiDepartmentSuggestionService geminiDepartmentSuggestionService)
        {
            _departmentService = departmentService;
            _geminiDepartmentSuggestionService = geminiDepartmentSuggestionService;
        }

        public async Task<DepartmentSuggestionResult> SuggestDepartmentAsync(
            string? title,
            string description)
        {
            var normalizedDescription = BuildSearchText(description);

            if (normalizedDescription.Length < 15)
            {
                return CreateManualSelectionResult();
            }

            var normalizedTitle = BuildSearchText(title);
            var normalizedCombinedText = string.Join(
                ' ',
                new[] { normalizedTitle, normalizedDescription }.Where(value => !string.IsNullOrWhiteSpace(value)));
            var inputAssessment = AnalyzeInput(normalizedCombinedText);

            if (inputAssessment.RequiresManualSelection)
            {
                return CreateManualSelectionResult();
            }

            var departments = await _departmentService.GetAllAsync();

            if (departments.Count == 0)
            {
                return CreateManualSelectionResult();
            }

            var departmentLookup = BuildDepartmentLookup(departments);
            var keywordSuggestion = BuildKeywordSuggestion(inputAssessment, departmentLookup);
            var geminiDepartmentName = await _geminiDepartmentSuggestionService
                .SuggestDepartmentNameAsync(title, description);

            if (string.Equals(geminiDepartmentName, "MANUAL", StringComparison.OrdinalIgnoreCase))
            {
                return keywordSuggestion != null
                    ? CreateMatchedResult(keywordSuggestion, "Matched from clear helpdesk keywords in the request.")
                    : CreateManualSelectionResult();
            }

            var geminiDepartment = ResolveDepartmentEntity(geminiDepartmentName, departments, departmentLookup);

            if (geminiDepartment != null)
            {
                if (keywordSuggestion != null && keywordSuggestion.Department.Id == geminiDepartment.Id)
                {
                    keywordSuggestion.ConfidenceScore = Math.Max(keywordSuggestion.ConfidenceScore, 92);
                    return CreateMatchedResult(
                        keywordSuggestion,
                        $"AI and ticket keywords both point to {geminiDepartment.Name}.");
                }

                if (keywordSuggestion == null)
                {
                    return CreateManualSelectionResult();
                }

                return CreateManualSelectionResult();
            }

            return keywordSuggestion != null
                ? CreateMatchedResult(keywordSuggestion, "Matched from clear helpdesk keywords in the request.")
                : CreateManualSelectionResult();
        }

        private static DepartmentSuggestionResult CreateManualSelectionResult()
        {
            return new DepartmentSuggestionResult
            {
                Department = null,
                ConfidenceScore = 0,
                Message = ManualSelectionMessage,
                RequiresManualSelection = true
            };
        }

        private static DepartmentSuggestionResult CreateMatchedResult(
            KeywordSuggestion keywordSuggestion,
            string message)
        {
            return new DepartmentSuggestionResult
            {
                Department = keywordSuggestion.Department,
                ConfidenceScore = keywordSuggestion.ConfidenceScore,
                Message = message,
                RequiresManualSelection = false
            };
        }

        private static InputAssessment AnalyzeInput(string normalizedCombinedText)
        {
            if (string.IsNullOrWhiteSpace(normalizedCombinedText))
            {
                return InputAssessment.Manual();
            }

            var tokens = ExtractTokens(normalizedCombinedText);
            var meaningfulTokens = tokens
                .Where(token => token.Length >= 3 && !StopWords.Contains(token))
                .ToList();

            if (meaningfulTokens.Count < 3)
            {
                return InputAssessment.Manual();
            }

            if (meaningfulTokens.Distinct(StringComparer.OrdinalIgnoreCase).Count() < 2)
            {
                return InputAssessment.Manual();
            }

            var tokenSet = meaningfulTokens.ToHashSet(StringComparer.OrdinalIgnoreCase);
            var hasHelpdeskContext = GeneralHelpdeskKeywords.Any(keyword =>
                KeywordExists(normalizedCombinedText, tokenSet, keyword));
            var departmentMatches = DepartmentKeywords.ToDictionary(
                department => department.Key,
                department => department.Value
                    .Where(keyword => KeywordExists(normalizedCombinedText, tokenSet, keyword.Key))
                    .Select(keyword => keyword.Key)
                    .Distinct(StringComparer.OrdinalIgnoreCase)
                    .ToList());

            var hasDepartmentKeyword = departmentMatches.Any(match => match.Value.Count > 0);

            if (!hasDepartmentKeyword)
            {
                return InputAssessment.Manual();
            }

            var hasClearDepartmentMatch = departmentMatches.Any(match =>
                match.Value.Count >= 2 || (match.Value.Count >= 1 && hasHelpdeskContext));

            return new InputAssessment
            {
                RequiresManualSelection = !hasClearDepartmentMatch,
                DepartmentMatches = departmentMatches,
                HasHelpdeskContext = hasHelpdeskContext
            };
        }

        private static KeywordSuggestion? BuildKeywordSuggestion(
            InputAssessment inputAssessment,
            IReadOnlyDictionary<string, DepartmentEntity> departmentLookup)
        {
            if (inputAssessment.RequiresManualSelection)
            {
                return null;
            }

            var scoreDetails = inputAssessment.DepartmentMatches
                .ToDictionary(
                    departmentEntry => departmentEntry.Key,
                    departmentEntry => new KeywordScoreDetail(
                        departmentEntry.Key,
                        departmentEntry.Value.Sum(keyword => DepartmentKeywords[departmentEntry.Key][keyword]),
                        departmentEntry.Value));

            var orderedScores = scoreDetails.Values
                .Where(detail => departmentLookup.ContainsKey(detail.DepartmentName))
                .OrderByDescending(detail => detail.Score)
                .ToList();

            if (orderedScores.Count == 0)
            {
                return null;
            }

            var bestMatch = orderedScores[0];
            var secondBestScore = orderedScores.Count > 1 ? orderedScores[1].Score : 0;

            if (bestMatch.Score < 4)
            {
                return null;
            }

            if (bestMatch.Score == secondBestScore)
            {
                return null;
            }

            if (secondBestScore > 0 && bestMatch.Score - secondBestScore < 2)
            {
                return null;
            }

            if (!departmentLookup.TryGetValue(bestMatch.DepartmentName, out var department))
            {
                return null;
            }

            var confidenceScore = 62 + Math.Min(bestMatch.Score * 4, 26);

            if (secondBestScore == 0)
            {
                confidenceScore += 4;
            }

            if (bestMatch.MatchedKeywords.Count >= 2)
            {
                confidenceScore += 4;
            }

            if (inputAssessment.HasHelpdeskContext)
            {
                confidenceScore += 2;
            }

            confidenceScore = Math.Clamp(confidenceScore, 60, 94);

            return new KeywordSuggestion
            {
                Department = department,
                ConfidenceScore = confidenceScore
            };
        }

        private static IReadOnlyDictionary<string, DepartmentEntity> BuildDepartmentLookup(
            IEnumerable<DepartmentEntity> departments)
        {
            var lookup = new Dictionary<string, DepartmentEntity>(StringComparer.OrdinalIgnoreCase);

            foreach (var department in departments)
            {
                var normalizedDepartmentName = NormalizeText(department.Name);

                foreach (var alias in DepartmentAliases)
                {
                    if (alias.Value.Any(keyword => normalizedDepartmentName.Contains(NormalizeText(keyword))))
                    {
                        lookup[alias.Key] = department;
                    }
                }
            }

            return lookup;
        }

        private static DepartmentEntity? ResolveDepartmentEntity(
            string? suggestedDepartmentName,
            IEnumerable<DepartmentEntity> departments,
            IReadOnlyDictionary<string, DepartmentEntity> departmentLookup)
        {
            if (string.IsNullOrWhiteSpace(suggestedDepartmentName))
            {
                return null;
            }

            if (departmentLookup.TryGetValue(suggestedDepartmentName, out var mappedDepartment))
            {
                return mappedDepartment;
            }

            var normalizedSuggestion = NormalizeText(suggestedDepartmentName);

            return departments.FirstOrDefault(department =>
                NormalizeText(department.Name).Equals(normalizedSuggestion, StringComparison.OrdinalIgnoreCase));
        }

        private static string NormalizeText(string? text)
        {
            if (string.IsNullOrWhiteSpace(text))
            {
                return string.Empty;
            }

            text = text.ToLower(new CultureInfo("tr-TR"));

            text = text
                .Replace("ı", "i")
                .Replace("ğ", "g")
                .Replace("ü", "u")
                .Replace("ş", "s")
                .Replace("ö", "o")
                .Replace("ç", "c");

            var normalized = text.Normalize(NormalizationForm.FormD);
            var builder = new StringBuilder();

            foreach (var character in normalized)
            {
                var category = CharUnicodeInfo.GetUnicodeCategory(character);

                if (category != UnicodeCategory.NonSpacingMark)
                {
                    builder.Append(character);
                }
            }

            return builder.ToString().Normalize(NormalizationForm.FormC);
        }

        private static string BuildSearchText(string? text)
        {
            var normalizedText = NormalizeText(text);
            var builder = new StringBuilder(normalizedText.Length);

            foreach (var character in normalizedText)
            {
                builder.Append(char.IsLetterOrDigit(character) ? character : ' ');
            }

            return string.Join(
                ' ',
                builder.ToString()
                    .Split(' ', StringSplitOptions.RemoveEmptyEntries));
        }

        private static List<string> ExtractTokens(string normalizedCombinedText)
        {
            return normalizedCombinedText
                .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                .ToList();
        }

        private static bool KeywordExists(
            string normalizedCombinedText,
            IReadOnlySet<string> tokenSet,
            string keyword)
        {
            var normalizedKeyword = BuildSearchText(keyword);

            if (string.IsNullOrWhiteSpace(normalizedKeyword))
            {
                return false;
            }

            if (!normalizedKeyword.Contains(' '))
            {
                return tokenSet.Contains(normalizedKeyword);
            }

            return $" {normalizedCombinedText} ".Contains(
                $" {normalizedKeyword} ",
                StringComparison.OrdinalIgnoreCase);
        }

        private sealed class KeywordSuggestion
        {
            public required DepartmentEntity Department { get; init; }
            public int ConfidenceScore { get; set; }
        }

        private sealed class KeywordScoreDetail
        {
            public KeywordScoreDetail(string departmentName, int score, List<string> matchedKeywords)
            {
                DepartmentName = departmentName;
                Score = score;
                MatchedKeywords = matchedKeywords;
            }

            public string DepartmentName { get; }
            public int Score { get; set; }
            public List<string> MatchedKeywords { get; }
        }

        private sealed class InputAssessment
        {
            public bool RequiresManualSelection { get; init; }
            public bool HasHelpdeskContext { get; init; }
            public required Dictionary<string, List<string>> DepartmentMatches { get; init; }

            public static InputAssessment Manual()
            {
                return new InputAssessment
                {
                    RequiresManualSelection = true,
                    HasHelpdeskContext = false,
                    DepartmentMatches = DepartmentKeywords.Keys.ToDictionary(
                        department => department,
                        _ => new List<string>())
                };
            }
        }
    }
}
