package ru.hh.school.analyst.setting.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.setting.entity.Setting;
import ru.hh.school.analyst.setting.entity.SettingKey;

@Repository
public interface SettingRepository extends JpaRepository<Setting, SettingKey> {

}
