using FP_BACKEND.Models.DTOs;

namespace FP_BACKEND.Services.AppointmentSer.Interfaces
{
    public interface IAppointmentService
    {
        Task<CreateAppointmentResponse> CreateAppointmentAsync(CreateAppointmentRequest request);
        Task<UpdateAppointmentResponse> UpdateAppointmentAsync(UpdateAppointmentRequest request);
        Task<DeleteAppointmentResponse> DeleteAppointmentAsync(DeleteAppointmentRequest request);
        Task<IEnumerable<AppointmentDto>> GetAllAppointmentsAsync();
        Task<IEnumerable<AppointmentDto>> GetAppointmentsByProviderAndDateAsync(int providerId, DateTime date);
    }
}
