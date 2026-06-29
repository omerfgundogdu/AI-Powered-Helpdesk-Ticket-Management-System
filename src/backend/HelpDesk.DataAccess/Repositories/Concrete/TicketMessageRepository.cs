using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Context;
using HelpDesk.DataAccess.Repositories.Abstract;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.DataAccess.Repositories.Concrete
{
    public class TicketMessageRepository : ITicketMessageRepository
    {
        private readonly AppDbContext _context;

        public TicketMessageRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(TicketMessageEntity message)
        {
            await _context.TicketMessages.AddAsync(message);
            await _context.SaveChangesAsync();
        }

        public async Task<List<TicketMessageEntity>> GetByTicketIdAsync(int ticketId)
        {
            return await _context.TicketMessages
                .Where(m => m.TicketId == ticketId)
                .Include(m => m.User)
                .ThenInclude(user => user.Department)
                .OrderBy(m => m.CreatedDate)
                .ThenBy(m => m.Id)
                .ToListAsync();
        }
    }
}
