export const VT_EVENTS = {
  USER_REGISTERED: 'user.registered',
  DOCTOR_REGISTERED: 'doctor.registered',
  DOCTOR_VERIFIED: 'doctor.verified',
  CLINIC_REGISTERED: 'clinic.registered',
  CLINIC_VERIFIED: 'clinic.verified',
  APPOINTMENT_REQUESTED: 'appointment.requested',
  APPOINTMENT_CONFIRMED: 'appointment.confirmed',
  APPOINTMENT_REJECTED: 'appointment.rejected',
  APPOINTMENT_CANCELLED: 'appointment.cancelled',
  PAYMENT_COMPLETED: 'payment.completed',
  PAYMENT_FAILED: 'payment.failed',
  PATIENT_CHECKED_IN: 'patient.checked_in',
} as const;

export type VtEventType = (typeof VT_EVENTS)[keyof typeof VT_EVENTS];

export const VT_QUEUES = {
  AUTH: 'vt.auth.queue',
  USER: 'vt.user.queue',
  PATIENT: 'vt.patient.queue',
  DOCTOR: 'vt.doctor.queue',
  CLINIC: 'vt.clinic.queue',
  SCHEDULE: 'vt.schedule.queue',
  APPOINTMENT: 'vt.appointment.queue',
  PAYMENT: 'vt.payment.queue',
  NOTIFICATION: 'vt.notification.queue',
  VERIFICATION: 'vt.verification.queue',
  REVIEW: 'vt.review.queue',
  REPORTING: 'vt.reporting.queue',
} as const;

export interface DomainEventEnvelope<TPayload = Record<string, unknown>> {
  eventId: string;
  eventType: VtEventType;
  occurredAt: string;
  correlationId?: string;
  payload: TPayload;
}
