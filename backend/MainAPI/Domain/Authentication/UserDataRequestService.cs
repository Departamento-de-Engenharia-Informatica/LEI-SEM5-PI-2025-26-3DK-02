using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DDDSample1.Domain.Shared;
using DDDSample1.Domain.Authentication;
using DDDSample1.Domain.DataRights;

namespace DDDSample1.Application.DataRights
{
    public class DataRightsService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IAppUserRepository _userRepo;
        private readonly IUserDataRequestRepository _logRepo;

        public DataRightsService(IUnitOfWork unitOfWork, IAppUserRepository userRepo, IUserDataRequestRepository logRepo)
        {
            this._unitOfWork = unitOfWork;
            this._userRepo = userRepo;
            this._logRepo = logRepo;
        }

        // 1. Pedido de Cópia de Dados 
        public async Task<UserDataDto> GetUserDataForExportAsync(AppUserId userId)
        {
            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null) return null;

            var log = new UserDataRequest(userId, DataRequestType.Export);
            await _logRepo.AddAsync(log);
            
            await _unitOfWork.CommitAsync();

            return new UserDataDto(user.Id.AsString(), user.Name, user.Foto, user.Role.ToString(), user.status);
        }

        // 2. Pedido de Retificação
        public async Task<UserDataDto> UpdateUserDataAsync(AppUserId userId, string newName, string newFoto)
        {
            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null) return null;

            user.UpdateData(newName, newFoto);
            
            var log = new UserDataRequest(userId, DataRequestType.Rectification);
            await _logRepo.AddAsync(log);

            await _unitOfWork.CommitAsync();

            return new UserDataDto(user.Id.AsString(), user.Name, user.Foto, user.Role.ToString(), user.status);
        }

        // 3. Pedido de Eliminação 
        public async Task<bool> DeleteUserDataAsync(AppUserId userId)
        {
            var user = await _userRepo.GetByIdAsync(userId);
            if (user == null) return false;

            user.Anonymize();

            var log = new UserDataRequest(userId, DataRequestType.Deletion);
            await _logRepo.AddAsync(log);

            await _unitOfWork.CommitAsync();

            return true;
        }
        
        // 4. Obter histórico de um utilizador específico 
        public async Task<List<UserDataRequestDto>> GetUserHistoryAsync(AppUserId userId)
        {
            var logs = await _logRepo.GetByUserIdAsync(userId);
            return logs.Select(r => new UserDataRequestDto(
                r.Id.AsString(),
                r.UserEmail.AsString(),
                r.RequestType.ToString(),
                r.RequestedAt
            )).ToList();
        }

        // 5. Obter todos os logs 
        public async Task<List<UserDataRequestDto>> GetAllRequestsAsync()
        {
            var logs = await _logRepo.GetAllAsync();
            return logs.Select(r => new UserDataRequestDto(
                r.Id.AsString(),
                r.UserEmail.AsString(),
                r.RequestType.ToString(),
                r.RequestedAt
            )).ToList();
        }
    }

    public record UserDataDto(string Email, string Name, string Foto, string Role, string Status);
    public record UserDataRequestDto(string Id, string UserEmail, string RequestType, DateTime RequestedAt);
}