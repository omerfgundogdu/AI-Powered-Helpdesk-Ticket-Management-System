using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Context;
using HelpDesk.DataAccess.Repositories.Abstract;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.DataAccess.Repositories.Concrete
{
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _context;

        public UserRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<UserEntity?> GetByIdAsync(int id)
        {
            return await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task<UserEntity?> GetByEmailAsync(string email)
        {
            var normalizedEmail = email.ToLower();

            return await _context.Users
                .FirstOrDefaultAsync(user => user.Email.ToLower() == normalizedEmail);
        }

        public async Task<List<UserEntity>> GetAllAsync()
        {
            return await _context.Users.ToListAsync();
        }

        public async Task AddAsync(UserEntity user)
        {
            await _context.Users.AddAsync(user);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> HasRelatedRecordsAsync(int userId)
        {
            return await _context.Tickets.AnyAsync(ticket =>
                       ticket.UserId == userId || ticket.AssignedAgentId == userId) ||
                   await _context.TicketMessages.AnyAsync(message => message.UserId == userId) ||
                   await _context.Notifications.AnyAsync(notification => notification.UserId == userId);
        }

        public async Task UpdateAsync(UserEntity user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(UserEntity user)
        {
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
        }
    }
}
