using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Context;
using HelpDesk.DataAccess.Repositories.Abstract;
using Microsoft.EntityFrameworkCore;

namespace HelpDesk.DataAccess.Repositories.Concrete
{
    public class TicketRepository : ITicketRepository
    {
        private readonly AppDbContext _context;

        public TicketRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<TicketEntity>> GetAllAsync()
        {
            return await _context.Tickets
                .Include(t => t.User)
                .Include(t => t.Department)
                .Include(t => t.AssignedAgent)
                .ToListAsync();
        }

        public async Task<TicketEntity?> GetByIdAsync(int id)
        {
            return await _context.Tickets
                .Include(t => t.User)
                .Include(t => t.Department)
                .Include(t => t.AssignedAgent)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task AddAsync(TicketEntity ticket)
        {
            await _context.Tickets.AddAsync(ticket);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(TicketEntity ticket)
        {
            _context.Tickets.Update(ticket);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(TicketEntity ticket)
        {
            _context.Tickets.Remove(ticket);
            await _context.SaveChangesAsync();
        }
    }
}