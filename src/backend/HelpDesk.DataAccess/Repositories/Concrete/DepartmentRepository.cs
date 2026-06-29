using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Context;
using HelpDesk.DataAccess.Repositories.Abstract;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.DataAccess.Repositories.Concrete
{
    public class DepartmentRepository : IDepartmentRepository
    {
        private readonly AppDbContext _context;

        public DepartmentRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<DepartmentEntity>> GetAllAsync()
        {
            return await _context.Departments
                .OrderBy(d => d.Name)
                .ToListAsync();
        }

        public async Task<DepartmentEntity?> GetByIdAsync(int id)
        {
            return await _context.Departments.FirstOrDefaultAsync(d => d.Id == id);
        }

        public async Task<DepartmentEntity?> GetByNameAsync(string name)
        {
            var normalizedName = name.ToLower();

            return await _context.Departments
                .FirstOrDefaultAsync(department => department.Name.ToLower() == normalizedName);
        }

        public async Task<bool> HasUsersAsync(int departmentId)
        {
            return await _context.Users.AnyAsync(user => user.DepartmentId == departmentId);
        }

        public async Task<bool> HasTicketsAsync(int departmentId)
        {
            return await _context.Tickets.AnyAsync(ticket => ticket.DepartmentId == departmentId);
        }

        public async Task AddAsync(DepartmentEntity department)
        {
            await _context.Departments.AddAsync(department);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(DepartmentEntity department)
        {
            _context.Departments.Update(department);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(DepartmentEntity department)
        {
            _context.Departments.Remove(department);
            await _context.SaveChangesAsync();
        }
    }
}
