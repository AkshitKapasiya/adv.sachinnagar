package com.advocatepro.service;

import com.advocatepro.entity.SiteSetting;
import com.advocatepro.repository.SiteSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@Transactional
public class SettingService {
    /**
     * Default website settings. Contact details and statistics are SAMPLE placeholders that the firm must
     * replace in Admin > Website Settings. While statsAreSample=true the website labels the figures as samples.
     */
    public static final Map<String, String> DEFAULTS = new LinkedHashMap<>();
    static {
        DEFAULTS.put("siteName", "Advocate Pro");
        DEFAULTS.put("taglineEn", "Justice. Integrity. Excellence.");
        DEFAULTS.put("taglineHi", "न्याय। निष्ठा। उत्कृष्टता।");
        DEFAULTS.put("phone", "+91 82799 67385");
        DEFAULTS.put("whatsapp", "918279967385");
        DEFAULTS.put("email", "nagarsachin1111@gmail.com");
        DEFAULTS.put("addressEn", "Chamber No. 618, District Court Complex, Saket, New Delhi");
        DEFAULTS.put("addressHi", "चैंबर नं. 618, ज़िला न्यायालय परिसर, साकेत, नई दिल्ली");
        DEFAULTS.put("mapQuery", "Saket District Court Complex, Saket, New Delhi");
        DEFAULTS.put("officeHoursEn", "Mon – Sat: 10:00 AM – 7:00 PM");
        DEFAULTS.put("officeHoursHi", "सोम – शनि: सुबह 10:00 – शाम 7:00");
        DEFAULTS.put("statYears", "15");
        DEFAULTS.put("statCases", "1200");
        DEFAULTS.put("statClients", "950");
        DEFAULTS.put("statAdvocates", "8");
        DEFAULTS.put("statsAreSample", "true");
        DEFAULTS.put("facebook", "");
        DEFAULTS.put("instagram", "");
        DEFAULTS.put("linkedin", "");
        DEFAULTS.put("twitter", "");
        DEFAULTS.put("youtube", "");
    }

    private final SiteSettingRepository repo;

    public SettingService(SiteSettingRepository repo) { this.repo = repo; }

    public void seedDefaults() {
        DEFAULTS.forEach((k, v) -> {
            if (!repo.existsById(k)) repo.save(new SiteSetting(k, v, true));
        });
    }

    @Transactional(readOnly = true)
    public Map<String, String> publicSettings() {
        Map<String, String> m = new LinkedHashMap<>(DEFAULTS);
        repo.findByPublicSettingTrue().forEach(s -> {
            if (DEFAULTS.containsKey(s.getKey())) m.put(s.getKey(), s.getValue());
        });
        return m;
    }

    @Transactional(readOnly = true)
    public Map<String, String> all() {
        Map<String, String> m = new LinkedHashMap<>(DEFAULTS);
        repo.findAll().forEach(s -> {
            if (DEFAULTS.containsKey(s.getKey())) m.put(s.getKey(), s.getValue());
        });
        return m;
    }

    public Map<String, String> update(Map<String, String> values) {
        values.forEach((k, v) -> {
            if (k == null || !DEFAULTS.containsKey(k)) return; // only known keys are editable
            String val = v == null ? "" : (v.length() > 2000 ? v.substring(0, 2000) : v.trim());
            SiteSetting s = repo.findById(k).orElse(new SiteSetting(k, val, true));
            s.setValue(val);
            repo.save(s);
        });
        return all();
    }
}
