using HelpDesk.Business.Services.Abstract;
using HelpDesk.Business.Models;
using HelpDesk.Core.Entities;
using HelpDesk.DataAccess.Repositories.Abstract;

namespace HelpDesk.Business.Services.Concrete
{
    public class UserService : IUserService
    {
        private static readonly string[] AllowedRoles = { "User", "Agent", "Supervisor", "Admin" };

        private readonly IUserRepository _userRepository;
        private readonly IDepartmentRepository _departmentRepository;

        public UserService(
            IUserRepository userRepository,
            IDepartmentRepository departmentRepository)
        {
            _userRepository = userRepository;
            _departmentRepository = departmentRepository;
        }

        public async Task<UserEntity?> GetByIdAsync(int id)
        {
            return await _userRepository.GetByIdAsync(id);
        }

        public async Task<List<UserEntity>> GetAllAsync()
        {
            return await _userRepository.GetAllAsync();
        }

        public async Task<UserDetailsResult> CreateAsync(
            string name,
            string email,
            string password,
            string role,
            int? departmentId)
        {
            var normalizedName = name.Trim();
            var normalizedEmail = email.Trim().ToLowerInvariant();
            var normalizedRole = role.Trim();

            if (string.IsNullOrWhiteSpace(normalizedName))
                throw new ArgumentException("Name is required.");

            if (string.IsNullOrWhiteSpace(normalizedEmail))
                throw new ArgumentException("Email is required.");

            if (string.IsNullOrWhiteSpace(password))
                throw new ArgumentException("Password is required.");

            if (!AllowedRoles.Contains(normalizedRole))
                throw new ArgumentException("Invalid role.");

            var existingUser = await _userRepository.GetByEmailAsync(normalizedEmail);

            if (existingUser != null)
                throw new InvalidOperationException("A user with this email already exists.");

            if (departmentId.HasValue)
            {
                var department = await _departmentRepository.GetByIdAsync(departmentId.Value);

                if (department == null)
                    throw new ArgumentException("Department not found.");
            }

            var user = new UserEntity
            {
                Name = normalizedName,
                Email = normalizedEmail,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                Role = normalizedRole,
                DepartmentId = departmentId
            };

            await _userRepository.AddAsync(user);

            return await MapToDetailsAsync(user);
        }

        public async Task<UserDetailsResult?> UpdateAsync(
            int userId,
            string name,
            string email,
            string role,
            int? departmentId)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null)
                return null;

            var normalizedName = name.Trim();
            var normalizedEmail = email.Trim().ToLowerInvariant();
            var normalizedRole = role.Trim();

            ValidateUserInput(normalizedName, normalizedEmail, normalizedRole);

            var existingUser = await _userRepository.GetByEmailAsync(normalizedEmail);

            if (existingUser != null && existingUser.Id != userId)
                throw new InvalidOperationException("A user with this email already exists.");

            await ValidateDepartmentAsync(departmentId);

            user.Name = normalizedName;
            user.Email = normalizedEmail;
            user.Role = normalizedRole;
            user.DepartmentId = departmentId;

            await _userRepository.UpdateAsync(user);

            return await MapToDetailsAsync(user);
        }

        public async Task<bool> DeleteAsync(int userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null)
                return false;

            if (await _userRepository.HasRelatedRecordsAsync(userId))
            {
                throw new InvalidOperationException(
                    "This user cannot be deleted because tickets, messages, assignments, or notifications reference the account.");
            }

            await _userRepository.DeleteAsync(user);
            return true;
        }

        public async Task<UserDetailsResult?> GetProfileAsync(int userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            return user == null ? null : await MapToDetailsAsync(user);
        }

        public async Task<bool> ChangePasswordAsync(
            int userId,
            string currentPassword,
            string newPassword,
            string confirmNewPassword)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null)
                return false;

            if (!BCrypt.Net.BCrypt.Verify(currentPassword, user.PasswordHash))
                throw new InvalidOperationException("Current password is incorrect.");

            if (newPassword.Length < 6 || newPassword.Length > 100)
                throw new ArgumentException("New password must be between 6 and 100 characters.");

            if (newPassword != confirmNewPassword)
                throw new ArgumentException("New password and confirmation must match.");

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(newPassword);
            await _userRepository.UpdateAsync(user);

            return true;
        }

        public async Task<UserEntity?> UpdateDepartmentAsync(int userId, int departmentId)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
                return null;

            user.DepartmentId = departmentId;

            await _userRepository.UpdateAsync(user);

            return user;
        }

        public async Task<UserEntity?> UpdateRoleAsync(int userId, string role)
        {
            if (!AllowedRoles.Contains(role))
                throw new ArgumentException("Invalid role.");

            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null)
                return null;

            user.Role = role;

            await _userRepository.UpdateAsync(user);

            return user;
        }

        private void ValidateUserInput(string name, string email, string role)
        {
            if (string.IsNullOrWhiteSpace(name))
                throw new ArgumentException("Name is required.");

            if (string.IsNullOrWhiteSpace(email))
                throw new ArgumentException("Email is required.");

            if (!AllowedRoles.Contains(role))
                throw new ArgumentException("Invalid role.");
        }

        private async Task ValidateDepartmentAsync(int? departmentId)
        {
            if (!departmentId.HasValue)
                return;

            var department = await _departmentRepository.GetByIdAsync(departmentId.Value);

            if (department == null)
                throw new ArgumentException("Department not found.");
        }

        private async Task<UserDetailsResult> MapToDetailsAsync(UserEntity user)
        {
            string? departmentName = null;

            if (user.DepartmentId.HasValue)
            {
                var department = await _departmentRepository.GetByIdAsync(user.DepartmentId.Value);
                departmentName = department?.Name;
            }

            return new UserDetailsResult
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role,
                DepartmentId = user.DepartmentId,
                DepartmentName = departmentName
            };
        }
    }
}
