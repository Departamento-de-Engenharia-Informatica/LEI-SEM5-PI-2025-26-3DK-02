using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Authentication;
using DDDSample1.Domain.Shared;
using Microsoft.Extensions.Configuration;

namespace DDDSample1.Domain.Authentication
{
    public class UserService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IAppUserRepository _userRepository;
        private readonly IEmailService _emailService;
        private readonly IConfiguration _configuration;

        public UserService(IUnitOfWork unitOfWork, IAppUserRepository userRepository, IEmailService emailService, IConfiguration configuration)
        {
            _unitOfWork = unitOfWork;
            _userRepository = userRepository;
            _emailService = emailService;
            _configuration = configuration;
        }

        // DTOS 
        public class CreateUserDto
        {
            public string Email { get; set; }
            public string Name { get; set; }
            public string Foto { get; set; }
            public Roles Role { get; set; } 
        }
        
        public class UpdateRoleDTO
        {
            public string Role { get; set; } 
        }

        public class UserDto
        {
            public string Email { get; set; }
            public string Name { get; set; }
            public string Foto { get; set; }
            public string Role { get; set; } 
            public string Status { get; set; }
        }
        
        public async Task<UserDto> CreateUserAsync(string email, string name, string foto)
        {
            var existingUser = await _userRepository.GetByEmailAsync(email);
            if (existingUser != null)
                throw new ArgumentException($"Já existe um utilizador com o email {email}.");

            var newUser = new AppUser(email, name, foto);
            
            var activationToken = GenerateActivationToken();
            newUser.SetActivationToken(activationToken, DateTime.UtcNow.AddHours(24));

            // Persist the new user before sending the activation email
            await _userRepository.AddAsync(newUser);
            await _unitOfWork.CommitAsync();

            // Build activation link using configuration (falls back to localhost)
            var frontendUrl = _configuration["Frontend:BaseUrl"] ?? "http://localhost:4200";
            var activationLink = $"{frontendUrl}/activate?email={Uri.EscapeDataString(email)}&token={activationToken}";

            _emailService.SendActivationEmail(email, activationLink);

            return ToDto(newUser);
        }

        public async Task<List<UserDto>> GetAllUsersAsync()
        {
            var users = await _userRepository.GetAllAsync();
            return users.Select(ToDto).ToList();
        }

        public async Task ActivateUserByEmailAsync(string email)
        {
            var user = await _userRepository.GetByEmailAsync(email);
            if (user == null)
                throw new ArgumentException($"Utilizador com email {email} não encontrado.");

            if (user.status == "active")
                throw new ArgumentException($"Utilizador {email} já se encontra ativo.");

            user.Activate();
            user.ClearActivationToken();
            await _userRepository.UpdateAsync(user);
            await _unitOfWork.CommitAsync();
        }
      
        public async Task ChangeUserRoleAsync(string email, UpdateRoleDTO request)
        {
            // CONVERSÃO SEGURA: string → Enum
            if (!Enum.TryParse<Roles>(request.Role, true, out var newRole))
                throw new ArgumentException($"Role '{request.Role}' não é válida.");

            var user = await _userRepository.GetByEmailAsync(email);
            if (user == null)
                throw new ArgumentException($"Utilizador com email {email} não encontrado.");

            if (user.Role == newRole)
                throw new ArgumentException($"Utilizador {email} já possui a role {request.Role}.");

            user.SetRole(newRole); 
            
            if (user.status == "deactivated" && newRole != Roles.Unknown)
            {
                user.Activate();
            }
            
            await _userRepository.UpdateAsync(user);
            await _unitOfWork.CommitAsync();
        }

        // 6. Para: [HttpPut("activate-with-token")]
        public async Task<string> ActivateUserWithTokenAsync(string token)
        {
            var frontendUrl = _configuration["Frontend:BaseUrl"] ?? "http://localhost:4200";

            // Procurar todos os utilizadores e tentar localizar pelo token
            var allUsers = await _userRepository.GetAllAsync();
            var user = allUsers.FirstOrDefault(u => u.ValidateActivationToken(token));

            if (user == null)
                return $"{frontendUrl}/activate?status=error";

            user.Activate();
            user.ClearActivationToken();
            await _userRepository.UpdateAsync(user);
            await _unitOfWork.CommitAsync();

            return $"{frontendUrl}/activate?status=success";
        }


        public async Task DeactivateUserAsync(string email)
        {
            var user = await _userRepository.GetByEmailAsync(email);
            if (user == null)
                throw new ArgumentException($"Utilizador com email {email} não encontrado.");

            if (user.status == "deactivated")
                throw new ArgumentException($"Utilizador {email} já se encontra desativado.");

            user.status = "deactivated";
            await _userRepository.UpdateAsync(user);
            await _unitOfWork.CommitAsync();
        }


       
        
        public async Task<UserDto> GetUserByIdAsync(string email)
        {
            var user = await _userRepository.GetByEmailAsync(email);
            return ToDto(user);
        }
        

        private UserDto ToDto(AppUser user)
        {
            return new UserDto
            {
                Email = user.Id.Value,
                Name = user.Name,
                Foto = user.Foto,
                Role = user.Role.ToString(),
                Status = user.status
            };
        }

        private string GenerateActivationToken()
        {
            return Guid.NewGuid().ToString() + DateTime.UtcNow.Ticks.ToString();
        }
    }

}