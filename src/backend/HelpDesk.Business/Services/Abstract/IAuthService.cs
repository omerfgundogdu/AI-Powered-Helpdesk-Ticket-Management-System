using HelpDesk.Core.Entities;

namespace HelpDesk.Business.Services.Abstract
{
    public interface IAuthService
    {
        /// <exception cref="InvalidOperationException">
        /// Thrown when a user with the same email already exists.
        /// </exception>
        Task<UserEntity> RegisterAsync(string name, string email, string password);
        Task<string?> LoginAsync(string email, string password);
    }
}
