using HelpDesk.Core.Entities;
using HelpDesk.Business.Models;

namespace HelpDesk.Business.Services.Abstract
{
    public interface IDepartmentService
    {
        Task<List<DepartmentEntity>> GetAllAsync();
        Task<DepartmentEntity?> GetByIdAsync(int id);
        Task<DepartmentDetailsResult> CreateAsync(string name);
        Task<DepartmentDetailsResult?> UpdateAsync(int departmentId, string name);
        Task<bool> DeleteAsync(int departmentId);
    }
}
