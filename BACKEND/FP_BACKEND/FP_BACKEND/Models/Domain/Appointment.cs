namespace FP_BACKEND.Models.Domain
{
    public class Appointment
    {
        public int AppointmentId { get; set; }
        public int ProviderId { get; set; }
        public int PatientId { get; set; }

        public DateTime StartTime { get; set; }
        public DateTime EndTime { get; set; }
        public int DurationMinutes { get; set; }
    }
}
