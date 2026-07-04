package ru.hh.school.analyst.setting.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.setting.dto.DeadlineResponse;
import ru.hh.school.analyst.setting.entity.Setting;
import ru.hh.school.analyst.setting.entity.SettingKey;
import ru.hh.school.analyst.setting.exception.DeadlineExpiredException;
import ru.hh.school.analyst.setting.exception.SettingNotFoundException;
import ru.hh.school.analyst.setting.repository.SettingRepository;

import java.time.Instant;

@Service
public class SettingService {
  private final SettingRepository settingRepository;

  public SettingService(SettingRepository settingRepository) {
    this.settingRepository = settingRepository;
  }

  @Transactional
  public void setDeadline(Instant deadline) {
    Setting setting = settingRepository.findById(SettingKey.DEADLINE)
        .orElse(new Setting(SettingKey.DEADLINE, null));

    if (deadline.isBefore(Instant.now())) {
      throw new DeadlineExpiredException();
    }
    setting.setValue(deadline.toString());

    settingRepository.save(setting);
  }

  public DeadlineResponse getDeadline() {
    return new DeadlineResponse(settingRepository.findById(SettingKey.DEADLINE)
        .map(Setting::getValue)
        .map(Instant::parse)
        .orElseThrow(() -> new SettingNotFoundException(SettingKey.DEADLINE)));
  }
}
