package com.advocatepro.entity;

/** Status enums shared across entities. */
public final class Enums {
    private Enums() {}

    public enum CaseStatus { NEW, OPEN, IN_PROGRESS, HEARING_SCHEDULED, ON_HOLD, CLOSED, WON, SETTLED }
    public enum HearingStatus { SCHEDULED, COMPLETED, ADJOURNED, CANCELLED }
    public enum AppointmentStatus { PENDING, CONFIRMED, COMPLETED, CANCELLED }
    public enum PaymentStatus { PENDING, PAID, PARTIAL, REFUNDED, CANCELLED }
    public enum InquiryStatus { NEW, IN_REVIEW, RESPONDED, CLOSED }
    public enum MessageStatus { NEW, READ, REPLIED, ARCHIVED }
}
