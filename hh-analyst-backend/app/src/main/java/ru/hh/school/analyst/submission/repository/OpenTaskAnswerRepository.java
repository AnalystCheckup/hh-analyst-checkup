package ru.hh.school.analyst.submission.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.hh.school.analyst.submission.entity.AnswerStatus;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.util.List;

@Repository
public interface OpenTaskAnswerRepository extends JpaRepository<OpenTaskAnswer, Long> {

  List<OpenTaskAnswer> findAllByStatusOrderBySubmittedAtDesc(AnswerStatus status);
}
