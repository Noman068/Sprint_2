namespace FP_BACKEND.Models.DTOs
{
    // Create Appointment
    public class CreateAppointmentRequest
    {
        public int ProviderId { get; set; }
        public int PatientId { get; set; }
        public DateTime StartTime { get; set; }
        public int DurationMinutes { get; set; }
    }

    public class CreateAppointmentResponse
    {
        public int AppointmentId { get; set; }
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
    }

    // Update Appointment
    public class UpdateAppointmentRequest
    {
        public int AppointmentId { get; set; }
        public DateTime StartTime { get; set; }
        public int DurationMinutes { get; set; }
    }

    public class UpdateAppointmentResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
    }

    // Appointment DTO
    public class AppointmentDto
    {
        public int AppointmentId { get; set; }
        public int ProviderId { get; set; }
        public string ProviderName { get; set; } = string.Empty;
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int DurationMinutes { get; set; }
    }

    // Delete Appointment
    public class DeleteAppointmentRequest
    {
        public int AppointmentId { get; set; }
    }

    public class DeleteAppointmentResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
