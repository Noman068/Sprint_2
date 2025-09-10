using FP_BACKEND.Models.Domain;
using FP_BACKEND.Models.DTOs;
using FP_BACKEND.Services.AppointmentSer.Interfaces;
using FP_BACKEND.Services.AuditSer.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FP_BACKEND.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AppointmentController : ControllerBase
    {
        private readonly IAppointmentService _appointmentService;
        private readonly IAuditService _auditService;

        public AppointmentController(IAppointmentService appointmentService, IAuditService auditService)
        {
            _appointmentService = appointmentService;
            _auditService = auditService;
        }

        // ================= Admin & Staff Only =================
        [HttpGet("all")]
        [Authorize(Roles = "admin,staff")]
        public async Task<IActionResult> GetAllAppointments()
        {
            var appointments = await _appointmentService.GetAllAppointmentsAsync();

            await _auditService.LogAuditAsync(new Audit(
                "GetAllAppointments",
                true,
                DateTime.Now,
                $"Retrieved {appointments.Count()} appointments.",
                GetCurrentUserId()
            ));

            return Ok(appointments);
        }

        [HttpPost("create")]
        [Authorize(Roles = "admin,staff")]
        public async Task<IActionResult> CreateAppointment([FromBody] CreateAppointmentRequest request)
        {
            var response = await _appointmentService.CreateAppointmentAsync(request);

            await _auditService.LogAuditAsync(new Audit(
                "CreateAppointment",
                response.Success,
                DateTime.Now,
                response.Message,
                GetCurrentUserId()
            ));

            if (response.Success) return Ok(response);
            return BadRequest(response);
        }

        [HttpPut("update")]
        [Authorize(Roles = "admin,staff")]
        public async Task<IActionResult> UpdateAppointment([FromBody] UpdateAppointmentRequest request)
        {
            var response = await _appointmentService.UpdateAppointmentAsync(request);

            await _auditService.LogAuditAsync(new Audit(
                "UpdateAppointment",
                response.Success,
                DateTime.Now,
                response.Message,
                GetCurrentUserId()
            ));

            if (response.Success) return Ok(response);
            return BadRequest(response);
        }

        [HttpDelete("delete/{id}")]
        [Authorize(Roles = "admin,staff")]
        public async Task<IActionResult> DeleteAppointment(int id)
        {
            var response = await _appointmentService.DeleteAppointmentAsync(new DeleteAppointmentRequest { AppointmentId = id });

            await _auditService.LogAuditAsync(new Audit(
                "DeleteAppointment",
                response.Success,
                DateTime.Now,
                response.Message,
                GetCurrentUserId()
            ));

            if (response.Success) return Ok(response);
            return BadRequest(response);
        }

        // ================= Clinician + Admin + Staff =================
        [HttpGet("by-provider/{providerId}/date/{date}")]
        [Authorize(Roles = "admin,staff,clinician")]
        public async Task<IActionResult> GetAppointmentsByProviderAndDate(int providerId, DateTime date)
        {
            var appointments = await _appointmentService.GetAppointmentsByProviderAndDateAsync(providerId, date);

            await _auditService.LogAuditAsync(new Audit(
                "GetAppointmentsByProviderAndDate",
                true,
                DateTime.Now,
                $"Retrieved {appointments.Count()} appointments for provider {providerId} on {date.ToShortDateString()}.",
                GetCurrentUserId()
            ));

            return Ok(appointments);
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)
                ?? User.FindFirst("sub");

            if (userIdClaim == null)
                throw new Exception("UserId not found in token.");

            return int.Parse(userIdClaim.Value);
        }
    }
}
