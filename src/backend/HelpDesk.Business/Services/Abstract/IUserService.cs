using HelpDesk.Core.Entities;
using HelpDesk.Business.Models;

namespace HelpDesk.Business.Services.Abstract
{
    public interface IUserService
    {
        Task<UserEntity?> GetByIdAsync(int id);
        Task<List<UserEntity>> GetAllAsync();
        Task<UserDetailsResult> CreateAsync(
            string name,
            string email,
            string password,
            string role,
            int? departmentId);
        Task<UserDetailsResult?> UpdateAsync(
            int userId,
            string name,
            string email,
            string role,
            int? departmentId);
        Task<bool> DeleteAsync(int userId);
        Task<UserDetailsResult?> GetProfileAsync(int userId);
        Task<bool> ChangePasswordAsync(
            int userId,
            string currentPassword,
            string newPassword,
            string confirmNewPassword);
        Task<UserEntity?> UpdateDepartmentAsync(int userId, int departmentId);
        Task<UserEntity?> UpdateRoleAsync(int userId, string role);
    }
}
