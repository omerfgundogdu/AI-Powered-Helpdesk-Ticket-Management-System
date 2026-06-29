using HelpDesk.Core.Files;

namespace HelpDesk.Business.Services.Abstract
{
    public interface IFileStorageService
    {
        Task<StoredFileMetadata> SaveTicketMessageAttachmentAsync(FileUploadRequest file);
    }
}
