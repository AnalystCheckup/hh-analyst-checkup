package ru.hh.school.analyst.setting.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;

@Entity
@Table(name = "setting")
public class Setting {
  @Id
  @Enumerated(EnumType.STRING)
  @Column(name = "key")
  private SettingKey key;

  @Column(name = "value", nullable = false)
  private String value;

  public Setting(SettingKey key, String value) {
    this.key = key;
    this.value = value;
  }

  public Setting() {
  }

  public SettingKey getKey() {
    return key;
  }

  public String getValue() {
    return value;
  }

  public void setValue(String value) {
    this.value = value;
  }
}
