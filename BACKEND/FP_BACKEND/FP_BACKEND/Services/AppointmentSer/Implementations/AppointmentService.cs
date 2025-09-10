using FP_BACKEND.Models.DTOs;
using FP_BACKEND.Repositories.AppointmentRepo.Interfaces;
using FP_BACKEND.Services.AppointmentSer.Interfaces;

namespace FP_BACKEND.Services.AppointmentSer.Implementations
{
    public class AppointmentService : IAppointmentService
    {
        private readonly IAppointmentRepository _repo;

        public AppointmentService(IAppointmentRepository repo)
        {
            _repo = repo;
        }

        public async Task<CreateAppointmentResponse> CreateAppointmentAsync(CreateAppointmentRequest request)
        {
            if (request.ProviderId <= 0 || request.PatientId <= 0 || request.DurationMinutes <= 0)
            {
                return new CreateAppointmentResponse
                {
                    Success = false,
                    Message = "Invalid input. ProviderId, PatientId, and DurationMinutes must be greater than 0."
                };
            }

            return await _repo.CreateAppointmentAsync(request);
        }

        public async Task<UpdateAppointmentResponse> UpdateAppointmentAsync(UpdateAppointmentRequest request)
        {
            if (request.AppointmentId <= 0 || request.DurationMinutes <= 0)
            {
                return new UpdateAppointmentResponse
                {
                    Success = false,
                    Message = "Invalid AppointmentId or DurationMinutes."
                };
            }

            return await _repo.UpdateAppointmentAsync(request);
        }

        public async Task<DeleteAppointmentResponse> DeleteAppointmentAsync(DeleteAppointmentRequest request)
        {
            if (request.AppointmentId <= 0)
            {
                return new DeleteAppointmentResponse
                {
                    Success = false,
                    Message = "Invalid AppointmentId."
                };
            }

            return await _repo.DeleteAppointmentAsync(request);
        }

        public async Task<IEnumerable<AppointmentDto>> GetAllAppointmentsAsync()
        {
            return await _repo.GetAllAppointmentsAsync();
        }

        public async Task<IEnumerable<AppointmentDto>> GetAppointmentsByProviderAndDateAsync(int providerId, DateTime date)
        {
            if (providerId <= 0)
            {
                return new List<AppointmentDto>();
            }

            return await _repo.GetAppointmentsByProviderAndDateAsync(providerId, date);
        }
    }
}
