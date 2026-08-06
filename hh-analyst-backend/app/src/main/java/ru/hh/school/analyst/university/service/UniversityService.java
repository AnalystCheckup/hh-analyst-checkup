package ru.hh.school.analyst.university.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.hh.school.analyst.university.dto.UniversityResponse;
import ru.hh.school.analyst.university.repository.UniversityRepository;

import java.util.List;

@Service
public class UniversityService {

  private final UniversityRepository universityRepository;

  public UniversityService(UniversityRepository universityRepository) {
    this.universityRepository = universityRepository;
  }

  @Transactional(readOnly = true)
  public List<UniversityResponse> getAll() {
    return universityRepository.findAllByOrderByNameAsc().stream()
        .map(UniversityResponse::from)
        .toList();
  }
}
