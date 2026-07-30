package ru.hh.school.analyst.candidate.mapper;

import org.springframework.stereotype.Component;
import ru.hh.school.analyst.candidate.dto.UserSnapshot;
import ru.hh.school.analyst.candidate.entity.User;

@Component
public class UserMapper {
  public UserSnapshot toSnapshot(User user) {
    return new UserSnapshot(
        user.getId(),
        user.getEmail(),
        user.getRole(),
        user.getTokenExpiresAt()
    );
  }
}
