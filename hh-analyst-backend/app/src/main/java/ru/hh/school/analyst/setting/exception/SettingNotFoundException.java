package ru.hh.school.analyst.setting.exception;

import ru.hh.school.analyst.setting.entity.SettingKey;

public class SettingNotFoundException extends RuntimeException {
  public SettingNotFoundException(SettingKey settingKey) {
    super(settingKey.name() + " is not configured");
  }
}
