package ru.hh.school.analyst.setting.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.setting.dto.SettingsSnapshot;
import ru.hh.school.analyst.setting.dto.SettingUpdateRequest;
import ru.hh.school.analyst.setting.entity.SelectionStatus;
import ru.hh.school.analyst.setting.entity.Setting;
import ru.hh.school.analyst.setting.entity.SettingKey;
import ru.hh.school.analyst.setting.exception.DeadlineExpiredException;
import ru.hh.school.analyst.setting.exception.SelectionAlreadyStartedException;
import ru.hh.school.analyst.setting.exception.SettingNotFoundException;
import ru.hh.school.analyst.setting.exception.SettingsLockedException;
import ru.hh.school.analyst.setting.repository.SettingRepository;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class SettingService {
  private final SettingRepository settingRepository;

  public SettingService(SettingRepository settingRepository) {
    this.settingRepository = settingRepository;
  }

  @Transactional
  public void updateSettings(SettingUpdateRequest updateRequest) {
    if (getSettings().status() != SelectionStatus.SETUP) {
      throw new SettingsLockedException("Settings cannot be modified while the selection is active.");
    }

    if (updateRequest.deadline() != null) {
      setDeadline(updateRequest.deadline());
    }

    if (updateRequest.countTasksWithCoding() != null) {
      setCountTasksWithCoding(updateRequest.countTasksWithCoding());
    }

    if (updateRequest.countTasksWithoutCoding() != null) {
      setCountTasksWithoutCoding(updateRequest.countTasksWithoutCoding());
    }

    if (updateRequest.countTasksForTest() != null) {
      setCountTasksForTest(updateRequest.countTasksForTest());
    }

    if (updateRequest.durationMinutesOfTest() != null) {
      setDurationMinutesOfTest(updateRequest.durationMinutesOfTest());
    }
  }

  @Transactional
  public void startSelection() {
    SettingsSnapshot snapshot = getSettings();
    if (snapshot.status() == SelectionStatus.ACTIVE) {
      throw new SelectionAlreadyStartedException("Selection is already active.");
    }
    validateSettings(snapshot, Instant.now());
    setSelectionStatus(SelectionStatus.ACTIVE);
  }

  public SettingsSnapshot getSettings() {
    return toSnapshot(settingRepository.findAll().stream()
        .collect(Collectors.toMap(Setting::getKey, Setting::getValue)));
  }

  @Scheduled(fixedDelay = 60000)
  @Transactional
  public void updateSelectionStatus() {
    SettingsSnapshot snapshot = getSettings();
    if (snapshot.deadline() == null) {
      return;
    }

    if (snapshot.status() == SelectionStatus.ACTIVE &&
        snapshot.deadline().isBefore(Instant.now())) {
      setSelectionStatus(SelectionStatus.SETUP);
    }
  }

  private void validateDeadlineNotExpired(Instant deadline, Instant now) {
    if (deadline == null) {
      throw new SettingNotFoundException(SettingKey.DEADLINE);
    }

    if (!deadline.isAfter(now)) {
      throw new DeadlineExpiredException();
    }
  }

  public void validateSettings(SettingsSnapshot settings, Instant now) {
    if (settings == null) {
      throw new IllegalArgumentException("Settings cannot be null");
    }

    validateDeadlineNotExpired(settings.deadline(), now);

    if (settings.countTasksWithCoding() == null) {
      throw new SettingNotFoundException(SettingKey.COUNT_TASKS_WITH_CODING);
    }

    if (settings.countTasksWithoutCoding() == null) {
      throw new SettingNotFoundException(SettingKey.COUNT_TASKS_WITHOUT_CODING);
    }

    if (settings.countTasksForTest() == null) {
      throw new SettingNotFoundException(SettingKey.COUNT_TASKS_FOR_TEST);
    }
    
    if (settings.durationMinutesOfTest() == null) {
      throw new SettingNotFoundException(SettingKey.DURATION_MINUTES_OF_TEST);
    }
  }

  @Transactional
  public void setDeadline(Instant deadline) {
    validateDeadlineNotExpired(deadline, Instant.now());
    saveSetting(SettingKey.DEADLINE, deadline.toString());
  }

  @Transactional
  public void setCountTasksWithCoding(Integer count) {
    saveSetting(SettingKey.COUNT_TASKS_WITH_CODING, count.toString());
  }

  @Transactional
  public void setCountTasksWithoutCoding(Integer count) {
    saveSetting(SettingKey.COUNT_TASKS_WITHOUT_CODING, count.toString());
  }

  @Transactional
  public void setCountTasksForTest(Integer count) {
    saveSetting(SettingKey.COUNT_TASKS_FOR_TEST, count.toString());
  }

  @Transactional
  public void setDurationMinutesOfTest(Integer minutes) {
    saveSetting(SettingKey.DURATION_MINUTES_OF_TEST, minutes.toString());
  }

  @Transactional
  public void setSelectionStatus(SelectionStatus status) {
    saveSetting(SettingKey.SELECTION_STATUS, status.name());
  }

  private void saveSetting(SettingKey key, String value) {
    Setting setting = settingRepository.findById(key)
        .orElse(new Setting(key, null));

    setting.setValue(value);
    settingRepository.save(setting);
  }

  private SettingsSnapshot toSnapshot(Map<SettingKey, String> settings) {
    return new SettingsSnapshot(
        Optional.ofNullable(settings.get(SettingKey.SELECTION_STATUS))
            .map(SelectionStatus::valueOf)
            .orElse(SelectionStatus.SETUP),

        Optional.ofNullable(settings.get(SettingKey.DEADLINE))
            .map(Instant::parse)
            .orElse(null),

        Optional.ofNullable(settings.get(SettingKey.COUNT_TASKS_WITH_CODING))
            .map(Integer::parseInt)
            .orElse(null),

        Optional.ofNullable(settings.get(SettingKey.COUNT_TASKS_WITHOUT_CODING))
            .map(Integer::parseInt)
            .orElse(null),

        Optional.ofNullable(settings.get(SettingKey.COUNT_TASKS_FOR_TEST))
            .map(Integer::parseInt)
            .orElse(null),

        Optional.ofNullable(settings.get(SettingKey.DURATION_MINUTES_OF_TEST))
            .map(Integer::parseInt)
            .orElse(null)
    );
  }
}
