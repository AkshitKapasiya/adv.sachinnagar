package com.advocatepro.dto;

import com.advocatepro.entity.Advocate;
import jakarta.validation.constraints.*;

public final class AdvocateDtos {
    private AdvocateDtos() {}

    public record AdvocateView(Long id, String nameEn, String nameHi, String designationEn, String designationHi,
                               String specializationEn, String specializationHi, String bioEn, String bioHi,
                               String email, String phone, String barRegistrationNo, Integer experienceYears,
                               String photoUrl, boolean featured, boolean active, Integer displayOrder,
                               Long userId, String userEmail) {
        public static AdvocateView from(Advocate a) {
            return new AdvocateView(a.getId(), a.getNameEn(), a.getNameHi(), a.getDesignationEn(), a.getDesignationHi(),
                    a.getSpecializationEn(), a.getSpecializationHi(), a.getBioEn(), a.getBioHi(), a.getEmail(),
                    a.getPhone(), a.getBarRegistrationNo(), a.getExperienceYears(), a.getPhotoUrl(), a.isFeatured(),
                    a.isActive(), a.getDisplayOrder(),
                    a.getUser() != null ? a.getUser().getId() : null,
                    a.getUser() != null ? a.getUser().getEmail() : null);
        }

        /** Public view hides internal/contact linkage. */
        public AdvocateView publicView() {
            return new AdvocateView(id, nameEn, nameHi, designationEn, designationHi, specializationEn, specializationHi,
                    bioEn, bioHi, email, null, barRegistrationNo, experienceYears, photoUrl, featured, active,
                    displayOrder, null, null);
        }
    }

    public record AdvocateRequest(
            @NotBlank(message = "Name (English) is required") @Size(max = 120) String nameEn,
            @Size(max = 120) String nameHi,
            @Size(max = 120) String designationEn,
            @Size(max = 120) String designationHi,
            @Size(max = 200) String specializationEn,
            @Size(max = 200) String specializationHi,
            String bioEn,
            String bioHi,
            @Email(message = "Enter a valid email") @Size(max = 160) String email,
            @Size(max = 30) String phone,
            @Size(max = 60) String barRegistrationNo,
            @Min(0) @Max(80) Integer experienceYears,
            @Size(max = 255) String photoUrl,
            Boolean featured,
            Boolean active,
            Integer displayOrder,
            Long userId) {}
}
