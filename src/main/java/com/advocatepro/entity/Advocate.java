package com.advocatepro.entity;

import jakarta.persistence.*;

/** Public advocate / team profile, optionally linked to a login account. */
@Entity
@Table(name = "advocates")
public class Advocate extends BaseEntity {
    @Column(nullable = false, length = 120)
    private String nameEn;
    @Column(length = 120)
    private String nameHi;
    @Column(length = 120)
    private String designationEn;
    @Column(length = 120)
    private String designationHi;
    @Column(length = 200)
    private String specializationEn;
    @Column(length = 200)
    private String specializationHi;
    @Column(columnDefinition = "TEXT")
    private String bioEn;
    @Column(columnDefinition = "TEXT")
    private String bioHi;
    @Column(length = 160)
    private String email;
    @Column(length = 30)
    private String phone;
    @Column(length = 60)
    private String barRegistrationNo;
    private Integer experienceYears;
    @Column(length = 255)
    private String photoUrl;
    private boolean featured;
    private boolean active = true;
    private Integer displayOrder = 0;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    public String getNameEn() { return nameEn; }
    public void setNameEn(String v) { this.nameEn = v; }
    public String getNameHi() { return nameHi; }
    public void setNameHi(String v) { this.nameHi = v; }
    public String getDesignationEn() { return designationEn; }
    public void setDesignationEn(String v) { this.designationEn = v; }
    public String getDesignationHi() { return designationHi; }
    public void setDesignationHi(String v) { this.designationHi = v; }
    public String getSpecializationEn() { return specializationEn; }
    public void setSpecializationEn(String v) { this.specializationEn = v; }
    public String getSpecializationHi() { return specializationHi; }
    public void setSpecializationHi(String v) { this.specializationHi = v; }
    public String getBioEn() { return bioEn; }
    public void setBioEn(String v) { this.bioEn = v; }
    public String getBioHi() { return bioHi; }
    public void setBioHi(String v) { this.bioHi = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public String getBarRegistrationNo() { return barRegistrationNo; }
    public void setBarRegistrationNo(String v) { this.barRegistrationNo = v; }
    public Integer getExperienceYears() { return experienceYears; }
    public void setExperienceYears(Integer v) { this.experienceYears = v; }
    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String v) { this.photoUrl = v; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean v) { this.featured = v; }
    public boolean isActive() { return active; }
    public void setActive(boolean v) { this.active = v; }
    public Integer getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(Integer v) { this.displayOrder = v; }
    public User getUser() { return user; }
    public void setUser(User v) { this.user = v; }
}
