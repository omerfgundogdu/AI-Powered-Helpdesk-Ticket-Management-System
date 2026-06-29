using HelpDesk.Core.Entities;

namespace HelpDesk.DataAccess.Repositories.Abstract
{
    public interface IDepartmentRepository
    {
        Task<List<DepartmentEntity>> GetAllAsync();
        Task<DepartmentEntity?> GetByIdAsync(int id);
        Task<DepartmentEntity?> GetByNameAsync(string name);
        Task<bool> HasUsersAsync(int departmentId);
        Task<bool> HasTicketsAsync(int departmentId);
        Task AddAsync(DepartmentEntity department);
        Task UpdateAsync(DepartmentEntity department);
        Task DeleteAsync(DepartmentEntity department);
    }
}
