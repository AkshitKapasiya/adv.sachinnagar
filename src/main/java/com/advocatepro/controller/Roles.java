package com.advocatepro.controller;

/** SpEL expressions for @PreAuthorize, kept in one place so permissions are easy to review. */
public final class Roles {
    private Roles() {}

    /** Any back-office user. */
    public static final String STAFF_ANY = "hasAnyRole('SUPER_ADMIN','ADVOCATE','STAFF')";
    /** Legal team: case & content management. */
    public static final String LEGAL = "hasAnyRole('SUPER_ADMIN','ADVOCATE')";
    /** Finance: payments. */
    public static final String FINANCE = "hasAnyRole('SUPER_ADMIN','STAFF')";
    public static final String SUPER_ADMIN = "hasRole('SUPER_ADMIN')";
    public static final String CLIENT = "hasRole('CLIENT')";
}
