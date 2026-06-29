using HelpDesk.Business.Services.Abstract;
using HelpDesk.Business.Models;
using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Repositories.Abstract;

namespace HelpDesk.Business.Services.Concrete
{
    public class DepartmentService : IDepartmentService
    {
        private readonly IDepartmentRepository _departmentRepository;

        public DepartmentService(IDepartmentRepository departmentRepository)
        {
            _departmentRepository = departmentRepository;
        }

        public async Task<List<DepartmentEntity>> GetAllAsync()
        {
            return await _departmentRepository.GetAllAsync();
        }

        public async Task<DepartmentEntity?> GetByIdAsync(int id)
        {
            return await _departmentRepository.GetByIdAsync(id);
        }

        public async Task<DepartmentDetailsResult> CreateAsync(string name)
        {
            var normalizedName = name.Trim();

            if (string.IsNullOrWhiteSpace(normalizedName))
                throw new ArgumentException("Department name is required.");

            var existingDepartment = await _departmentRepository.GetByNameAsync(normalizedName);

            if (existingDepartment != null)
                throw new InvalidOperationException("A department with this name already exists.");

            var department = new DepartmentEntity
            {
                Name = normalizedName
            };

            await _departmentRepository.AddAsync(department);

            return MapToDetails(department);
        }

        public async Task<DepartmentDetailsResult?> UpdateAsync(int departmentId, string name)
        {
            var department = await _departmentRepository.GetByIdAsync(departmentId);

            if (department == null)
                return null;

            var normalizedName = name.Trim();

            if (string.IsNullOrWhiteSpace(normalizedName))
                throw new ArgumentException("Department name is required.");

            var existingDepartment = await _departmentRepository.GetByNameAsync(normalizedName);

            if (existingDepartment != null && existingDepartment.Id != departmentId)
                throw new InvalidOperationException("A department with this name already exists.");

            department.Name = normalizedName;
            await _departmentRepository.UpdateAsync(department);

            return MapToDetails(department);
        }

        public async Task<bool> DeleteAsync(int departmentId)
        {
            var department = await _departmentRepository.GetByIdAsync(departmentId);

            if (department == null)
                return false;

            if (await _departmentRepository.HasUsersAsync(departmentId))
            {
                throw new InvalidOperationException(
                    "This department cannot be deleted because users are assigned to it.");
            }

            if (await _departmentRepository.HasTicketsAsync(departmentId))
            {
                throw new InvalidOperationException(
                    "This department cannot be deleted because tickets belong to it.");
            }

            await _departmentRepository.DeleteAsync(department);
            return true;
        }

        private static DepartmentDetailsResult MapToDetails(DepartmentEntity department)
        {
            return new DepartmentDetailsResult
            {
                Id = department.Id,
                Name = department.Name
            };
        }
    }
}
