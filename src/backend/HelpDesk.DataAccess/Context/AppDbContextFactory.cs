using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using System.Text.Json;

namespace HelpDesk.DataAccess.Context
{
    public class AppDbContextFactory : IDesignTimeDbContextFactory<AppDbContext>
    {
        public AppDbContext CreateDbContext(string[] args)
        {
            var apiProjectPath = ResolveApiProjectPath();
            var environmentName = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")
                ?? "Development";

            var connectionString = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
                ?? ReadConnectionString(Path.Combine(apiProjectPath, $"appsettings.{environmentName}.json"))
                ?? ReadConnectionString(Path.Combine(apiProjectPath, "appsettings.json"))
                ?? throw new InvalidOperationException("DefaultConnection string was not found.");

            var optionsBuilder = new DbContextOptionsBuilder<AppDbContext>();
            optionsBuilder.UseNpgsql(connectionString);

            return new AppDbContext(optionsBuilder.Options);
        }

        private static string ResolveApiProjectPath()
        {
            var currentDirectory = new DirectoryInfo(Directory.GetCurrentDirectory());

            while (currentDirectory != null)
            {
                var nestedCandidate = Path.Combine(
                    currentDirectory.FullName,
                    "src",
                    "backend",
                    "HelpDesk.API");

                if (Directory.Exists(nestedCandidate))
                    return nestedCandidate;

                var siblingCandidate = Path.Combine(currentDirectory.FullName, "HelpDesk.API");

                if (Directory.Exists(siblingCandidate))
                    return siblingCandidate;

                currentDirectory = currentDirectory.Parent;
            }

            throw new InvalidOperationException(
                "Could not locate the HelpDesk.API project directory for design-time configuration.");
        }

        private static string? ReadConnectionString(string filePath)
        {
            if (!File.Exists(filePath))
                return null;

            using var jsonDocument = JsonDocument.Parse(File.ReadAllText(filePath));

            if (!jsonDocument.RootElement.TryGetProperty("ConnectionStrings", out var connectionStrings))
                return null;

            if (!connectionStrings.TryGetProperty("DefaultConnection", out var defaultConnection))
                return null;

            return defaultConnection.GetString();
        }
    }
}
