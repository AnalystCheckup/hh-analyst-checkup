package ru.hh.school.analyst.ai.usecase.review.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OpenTaskAiReviewRepository extends JpaRepository<OpenTaskAiReview, Long> {

  /** Актуальный вердикт — самый свежий: прежние остаются в истории, но показывается последний. */
  Optional<OpenTaskAiReview> findFirstByAnswerIdOrderByCreatedAtDesc(Long answerId);

  /** Вся история проверок ответа, свежие первыми: администратор может выбрать прежнюю оценку. */
  List<OpenTaskAiReview> findAllByAnswerIdOrderByCreatedAtDesc(Long answerId);

  boolean existsByAnswerId(Long answerId);
}
