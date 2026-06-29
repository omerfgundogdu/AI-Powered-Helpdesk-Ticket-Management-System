namespace HelpDesk.Core.Files
{
    public class FileUploadRequest
    {
        public string FileName { get; set; } = string.Empty;

        public string? ContentType { get; set; }

        public long Length { get; set; }

        public Stream Content { get; set; } = Stream.Null;
    }
}
