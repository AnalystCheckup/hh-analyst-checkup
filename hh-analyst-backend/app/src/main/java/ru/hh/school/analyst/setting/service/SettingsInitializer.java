package ru.hh.school.analyst.setting.service;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.config.properties.TaskAssignmentProperties;
import ru.hh.school.analyst.setting.entity.SelectionStatus;
import ru.hh.school.analyst.setting.entity.Setting;
import ru.hh.school.analyst.setting.entity.SettingKey;
import ru.hh.school.analyst.setting.repository.SettingRepository;

@Component
public class SettingsInitializer implements ApplicationRunner {

  private final SettingRepository settingRepository;
  private final TaskAssignmentProperties properties;

  public SettingsInitializer(
      SettingRepository settingRepository,
      TaskAssignmentProperties properties
  ) {
    this.settingRepository = settingRepository;
    this.properties = properties;
  }

  @Override
  @Transactional
  public void run(ApplicationArguments args) {
    createIfAbsent(
        SettingKey.COUNT_TASKS_WITH_CODING,
        String.valueOf(properties.withCodingCount())
    );

    createIfAbsent(
        SettingKey.COUNT_TASKS_WITHOUT_CODING,
        String.valueOf(properties.withoutCodingCount())
    );

    createIfAbsent(
        SettingKey.COUNT_TASKS_FOR_TEST,
        String.valueOf(properties.countForTest())
    );

    createIfAbsent(
        SettingKey.DURATION_MINUTES_OF_TEST,
        String.valueOf(properties.durationMinutesOfTest())
    );

    createIfAbsent(
        SettingKey.SELECTION_STATUS,
        SelectionStatus.SETUP.name()
    );

    createIfAbsent(
        SettingKey.INVITE_MESSAGE,
        """
          Здравствуйте!

          Воспользуйтесь этой ссылкой для доступа к личному кабинету.

          Если вы не запрашивали это письмо, пожалуйста, проигнорируйте его!
          """
    );
  }

  private void createIfAbsent(SettingKey key, String value) {
    settingRepository.findById(key)
        .orElseGet(() -> settingRepository.save(new Setting(key, value)));
  }
}
