package com.advocatepro.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "site_settings")
public class SiteSetting {
    @Id
    @Column(name = "setting_key", length = 80)
    private String key;
    @Column(name = "setting_value", length = 2000)
    private String value;
    /** Public settings are exposed to the website without login. */
    private boolean publicSetting = true;

    public SiteSetting() {}
    public SiteSetting(String key, String value, boolean publicSetting) {
        this.key = key; this.value = value; this.publicSetting = publicSetting;
    }
    public String getKey() { return key; }
    public void setKey(String v) { this.key = v; }
    public String getValue() { return value; }
    public void setValue(String v) { this.value = v; }
    public boolean isPublicSetting() { return publicSetting; }
    public void setPublicSetting(boolean v) { this.publicSetting = v; }
}
