using HelpDesk.Core.Entities;

namespace HelpDesk.DataAccess.Repositories.Abstract
{
    public interface IUserRepository
    {
        Task<UserEntity?> GetByIdAsync(int id);
        Task<UserEntity?> GetByEmailAsync(string email);
        Task<List<UserEntity>> GetAllAsync();
        Task<bool> HasRelatedRecordsAsync(int userId);
        Task AddAsync(UserEntity user);
        Task UpdateAsync(UserEntity user);
        Task DeleteAsync(UserEntity user);
    }
}
