using HelpDesk.Business.Services.Abstract;
using HelpDesk.Core.Files;

namespace HelpDesk.Business.Services.Concrete
{
    public class FileStorageService : IFileStorageService
    {
        private const long MaxFileSizeInBytes = 10 * 1024 * 1024;

        private static readonly Dictionary<string, string> AllowedContentTypes =
            new(StringComparer.OrdinalIgnoreCase)
            {
                [".png"] = "image/png",
                [".jpg"] = "image/jpeg",
                [".jpeg"] = "image/jpeg",
                [".pdf"] = "application/pdf"
            };

        private readonly IWebRootPathProvider _webRootPathProvider;

        public FileStorageService(IWebRootPathProvider webRootPathProvider)
        {
            _webRootPathProvider = webRootPathProvider;
        }

        public async Task<StoredFileMetadata> SaveTicketMessageAttachmentAsync(FileUploadRequest file)
        {
            if (file == null)
                throw new ArgumentNullException(nameof(file));

            if (file.Length <= 0)
                throw new ArgumentException("Attachment file must not be empty.");

            if (file.Length > MaxFileSizeInBytes)
                throw new ArgumentException("Attachment file size must be 10 MB or smaller.");

            var originalFileName = Path.GetFileName(file.FileName);
            var fileExtension = Path.GetExtension(originalFileName);

            if (string.IsNullOrWhiteSpace(fileExtension) ||
                !AllowedContentTypes.TryGetValue(fileExtension, out var contentType))
            {
                throw new ArgumentException("Only .png, .jpg, .jpeg, and .pdf files are allowed.");
            }

            var uniqueFileName = $"{Guid.NewGuid():N}{fileExtension.ToLowerInvariant()}";
            var webRootPath = _webRootPathProvider.GetWebRootPath();
            var uploadFolderPath = Path.Combine(webRootPath, "uploads", "ticket-messages");

            Directory.CreateDirectory(uploadFolderPath);

            var storedFilePath = Path.Combine(uploadFolderPath, uniqueFileName);

            await using (var fileStream = new FileStream(
                storedFilePath,
                FileMode.Create,
                FileAccess.Write,
                FileShare.None,
                bufferSize: 81920,
                useAsync: true))
            {
                await file.Content.CopyToAsync(fileStream);
            }

            return new StoredFileMetadata
            {
                FileName = originalFileName,
                FilePath = $"/uploads/ticket-messages/{uniqueFileName}",
                ContentType = contentType
            };
        }
    }
}
