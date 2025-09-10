using FP_BACKEND.DBhelper.Connection;
using FP_BACKEND.Models.DTOs;
using FP_BACKEND.Repositories.AppointmentRepo.Interfaces;
using Microsoft.Data.SqlClient;
using System.Data;

namespace FP_BACKEND.Repositories.AppointmentRepo.Implementations
{
    public class AppointmentRepository : IAppointmentRepository
    {
        private readonly ISqlConnectionFactory _factory;

        public AppointmentRepository(ISqlConnectionFactory factory)
        {
            _factory = factory;
        }

        public async Task<CreateAppointmentResponse> CreateAppointmentAsync(CreateAppointmentRequest request)
        {
            var response = new CreateAppointmentResponse();
            try
            {
                using var conn = _factory.CreateConnection();
                using var cmd = new SqlCommand("STP_ADD_APPOINTMENT", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                cmd.Parameters.AddWithValue("@ProviderId", request.ProviderId);
                cmd.Parameters.AddWithValue("@PatientId", request.PatientId);
                cmd.Parameters.AddWithValue("@StartTime", request.StartTime);
                cmd.Parameters.AddWithValue("@DurationMinutes", request.DurationMinutes);

                var outputId = new SqlParameter("@AppointmentId", SqlDbType.Int)
                {
                    Direction = ParameterDirection.Output
                };
                cmd.Parameters.Add(outputId);

                await conn.OpenAsync();
                int rows = await cmd.ExecuteNonQueryAsync();

                response.Success = rows > 0;
                response.AppointmentId = rows > 0 ? (int)outputId.Value : 0;
                response.Message = rows > 0 ? "Appointment created successfully." : "Failed to create appointment.";
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = $"Error creating appointment: {ex.Message}";
            }

            return response;
        }

        public async Task<UpdateAppointmentResponse> UpdateAppointmentAsync(UpdateAppointmentRequest request)
        {
            var response = new UpdateAppointmentResponse();
            try
            {
                using var conn = _factory.CreateConnection();
                using var cmd = new SqlCommand("STP_UPDATE_APPOINTMENT", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                cmd.Parameters.AddWithValue("@AppointmentId", request.AppointmentId);
                cmd.Parameters.AddWithValue("@StartTime", request.StartTime);
                cmd.Parameters.AddWithValue("@DurationMinutes", request.DurationMinutes);

                await conn.OpenAsync();
                int rows = await cmd.ExecuteNonQueryAsync();

                response.Success = rows > 0;
                response.Message = rows > 0 ? "Appointment updated successfully." : "Failed to update appointment.";
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = $"Error updating appointment: {ex.Message}";
            }

            return response;
        }

        public async Task<DeleteAppointmentResponse> DeleteAppointmentAsync(DeleteAppointmentRequest request)
        {
            var response = new DeleteAppointmentResponse();
            try
            {
                using var conn = _factory.CreateConnection();
                using var cmd = new SqlCommand("STP_DELETE_APPOINTMENT", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                cmd.Parameters.AddWithValue("@AppointmentId", request.AppointmentId);

                await conn.OpenAsync();
                int rows = await cmd.ExecuteNonQueryAsync();

                response.Success = rows > 0;
                response.Message = rows > 0 ? "Appointment deleted successfully." : "Failed to delete appointment.";
            }
            catch (Exception ex)
            {
                response.Success = false;
                response.Message = $"Error deleting appointment: {ex.Message}";
            }

            return response;
        }

        public async Task<IEnumerable<AppointmentDto>> GetAllAppointmentsAsync()
        {
            var appointments = new List<AppointmentDto>();
            try
            {
                using var conn = _factory.CreateConnection();
                using var cmd = new SqlCommand("STP_GET_APPOINTMENTS", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                await conn.OpenAsync();
                using var reader = await cmd.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    appointments.Add(new AppointmentDto
                    {
                        AppointmentId = reader.GetInt32(0),
                        ProviderId = reader.GetInt32(1),
                        ProviderName = reader.GetString(2),
                        PatientId = reader.GetInt32(3),
                        PatientName = reader.GetString(4),
                        StartTime = reader.GetDateTime(5),
                        EndTime = reader.GetDateTime(6),
                        DurationMinutes = reader.GetInt32(7)
                    });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error fetching appointments: {ex.Message}");
            }
            return appointments;
        }

        public async Task<IEnumerable<AppointmentDto>> GetAppointmentsByProviderAndDateAsync(int providerId, DateTime date)
        {
            var appointments = new List<AppointmentDto>();
            try
            {
                using var conn = _factory.CreateConnection();
                using var cmd = new SqlCommand("STP_GET_APPOINTMENTS_BY_PROVIDER_AND_DATE", conn)
                {
                    CommandType = CommandType.StoredProcedure
                };

                cmd.Parameters.AddWithValue("@ProviderId", providerId);
                cmd.Parameters.AddWithValue("@Date", date);

                await conn.OpenAsync();
                using var reader = await cmd.ExecuteReaderAsync();

                while (await reader.ReadAsync())
                {
                    appointments.Add(new AppointmentDto
                    {
                        AppointmentId = reader.GetInt32(0),
                        ProviderId = reader.GetInt32(1),
                        ProviderName = reader.GetString(2),
                        PatientId = reader.GetInt32(3),
                        PatientName = reader.GetString(4),
                        StartTime = reader.GetDateTime(5),
                        EndTime = reader.GetDateTime(6),
                        DurationMinutes = reader.GetInt32(7)
                    });
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error fetching appointments by provider/date: {ex.Message}");
            }
            return appointments;
        }
    }
}
