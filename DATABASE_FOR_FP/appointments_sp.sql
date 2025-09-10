USE [care_6612];
GO

-- =========================
-- Add Appointment
-- =========================
IF OBJECT_ID('DBO.STP_ADD_APPOINTMENT', 'P') IS NOT NULL
    DROP PROCEDURE DBO.STP_ADD_APPOINTMENT;
GO

CREATE PROCEDURE DBO.STP_ADD_APPOINTMENT
    @ProviderId INT,
    @PatientId INT,
    @StartTime DATETIME,
    @DurationMinutes INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @EndTime DATETIME = DATEADD(MINUTE, @DurationMinutes, @StartTime);

    -- Validate duration
    IF @DurationMinutes NOT IN (15,30,60)
    BEGIN
        RAISERROR('Invalid appointment duration. Must be 15, 30, or 60 minutes.', 16, 1);
        RETURN;
    END

    -- Get provider schedule
    DECLARE @WorkStart TIME, @WorkEnd TIME, @BreakStart TIME, @BreakEnd TIME;
    SELECT @WorkStart = StartTime, @WorkEnd = EndTime,
           @BreakStart = BreakStart, @BreakEnd = BreakEnd
    FROM DBO.PROVIDERS WHERE ProviderId = @ProviderId;

    IF @WorkStart IS NULL
    BEGIN
        RAISERROR('Provider not found.', 16, 1);
        RETURN;
    END

    -- Check working hours
    IF (CAST(@StartTime AS TIME) < @WorkStart OR CAST(@EndTime AS TIME) > @WorkEnd)
    BEGIN
        RAISERROR('Appointment is outside provider working hours.', 16, 1);
        RETURN;
    END

    -- Check break time
    IF (CAST(@StartTime AS TIME) < @BreakEnd AND CAST(@EndTime AS TIME) > @BreakStart)
    BEGIN
        RAISERROR('Appointment overlaps with provider break time.', 16, 1);
        RETURN;
    END

    -- Check overlapping appointments
    IF EXISTS (
        SELECT 1 FROM DBO.APPOINTMENTS
        WHERE ProviderId = @ProviderId
          AND (@StartTime < EndTime AND @EndTime > StartTime)
    )
    BEGIN
        RAISERROR('Appointment overlaps with another appointment.', 16, 1);
        RETURN;
    END

    -- Insert appointment
    INSERT INTO DBO.APPOINTMENTS (ProviderId, PatientId, StartTime, EndTime, DurationMinutes)
    VALUES (@ProviderId, @PatientId, @StartTime, @EndTime, @DurationMinutes);

END
GO


-- =========================
-- Update Appointment
-- =========================
IF OBJECT_ID('DBO.STP_UPDATE_APPOINTMENT', 'P') IS NOT NULL
    DROP PROCEDURE DBO.STP_UPDATE_APPOINTMENT;
GO

CREATE PROCEDURE DBO.STP_UPDATE_APPOINTMENT
    @AppointmentId INT,
    @StartTime DATETIME,
    @DurationMinutes INT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ProviderId INT, @PatientId INT;
    SELECT @ProviderId = ProviderId, @PatientId = PatientId
    FROM DBO.APPOINTMENTS WHERE AppointmentId = @AppointmentId;

    IF @ProviderId IS NULL
    BEGIN
        RAISERROR('Appointment not found.', 16, 1);
        RETURN;
    END

    DECLARE @EndTime DATETIME = DATEADD(MINUTE, @DurationMinutes, @StartTime);

    -- Run same validation as insert
    -- (reusing same logic, but skipping insert)
    DECLARE @WorkStart TIME, @WorkEnd TIME, @BreakStart TIME, @BreakEnd TIME;
    SELECT @WorkStart = StartTime, @WorkEnd = EndTime,
           @BreakStart = BreakStart, @BreakEnd = BreakEnd
    FROM DBO.PROVIDERS WHERE ProviderId = @ProviderId;

    IF @WorkStart IS NULL
    BEGIN
        RAISERROR('Provider not found.', 16, 1);
        RETURN;
    END

    IF @DurationMinutes NOT IN (15,30,60)
    BEGIN
        RAISERROR('Invalid appointment duration.', 16, 1);
        RETURN;
    END

    IF (CAST(@StartTime AS TIME) < @WorkStart OR CAST(@EndTime AS TIME) > @WorkEnd)
    BEGIN
        RAISERROR('Appointment is outside provider working hours.', 16, 1);
        RETURN;
    END

    IF (CAST(@StartTime AS TIME) < @BreakEnd AND CAST(@EndTime AS TIME) > @BreakStart)
    BEGIN
        RAISERROR('Appointment overlaps with provider break time.', 16, 1);
        RETURN;
    END

    IF EXISTS (
        SELECT 1 FROM DBO.APPOINTMENTS
        WHERE ProviderId = @ProviderId
          AND AppointmentId <> @AppointmentId
          AND (@StartTime < EndTime AND @EndTime > StartTime)
    )
    BEGIN
        RAISERROR('Appointment overlaps with another appointment.', 16, 1);
        RETURN;
    END

    -- Update
    UPDATE DBO.APPOINTMENTS
    SET StartTime = @StartTime,
        EndTime = @EndTime,
        DurationMinutes = @DurationMinutes
    WHERE AppointmentId = @AppointmentId;
END
GO


-- =========================
-- Delete Appointment
-- =========================
IF OBJECT_ID('DBO.STP_DELETE_APPOINTMENT', 'P') IS NOT NULL
    DROP PROCEDURE DBO.STP_DELETE_APPOINTMENT;
GO

CREATE PROCEDURE DBO.STP_DELETE_APPOINTMENT
    @AppointmentId INT
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM DBO.APPOINTMENTS
    WHERE AppointmentId = @AppointmentId;
END
GO


-- =========================
-- Get All Appointments
-- =========================
IF OBJECT_ID('DBO.STP_GET_APPOINTMENTS', 'P') IS NOT NULL
    DROP PROCEDURE DBO.STP_GET_APPOINTMENTS;
GO

CREATE PROCEDURE DBO.STP_GET_APPOINTMENTS
AS
BEGIN
    SET NOCOUNT ON;

    SELECT A.AppointmentId, 
           A.ProviderId, P.FirstName + ' ' + P.LastName AS ProviderName,
           A.PatientId, PT.FirstName + ' ' + PT.LastName AS PatientName,
           A.StartTime, A.EndTime, A.DurationMinutes
    FROM DBO.APPOINTMENTS A
    JOIN DBO.PROVIDERS P ON A.ProviderId = P.ProviderId
    JOIN DBO.PATIENTS PT ON A.PatientId = PT.ID;
END
GO


-- =========================
-- Get Appointments by Provider and Date
-- =========================
IF OBJECT_ID('DBO.STP_GET_APPOINTMENTS_BY_PROVIDER_AND_DATE', 'P') IS NOT NULL
    DROP PROCEDURE DBO.STP_GET_APPOINTMENTS_BY_PROVIDER_AND_DATE;
GO

CREATE PROCEDURE DBO.STP_GET_APPOINTMENTS_BY_PROVIDER_AND_DATE
    @ProviderId INT,
    @Date DATE
AS
BEGIN
    SET NOCOUNT ON;

    SELECT A.AppointmentId, 
           A.ProviderId, P.FirstName + ' ' + P.LastName AS ProviderName,
           A.PatientId, PT.FirstName + ' ' + PT.LastName AS PatientName,
           A.StartTime, A.EndTime, A.DurationMinutes
    FROM DBO.APPOINTMENTS A
    JOIN DBO.PROVIDERS P ON A.ProviderId = P.ProviderId
    JOIN DBO.PATIENTS PT ON A.PatientId = PT.ID
    WHERE A.ProviderId = @ProviderId
      AND CAST(A.StartTime AS DATE) = @Date
    ORDER BY A.StartTime;
END
GO


