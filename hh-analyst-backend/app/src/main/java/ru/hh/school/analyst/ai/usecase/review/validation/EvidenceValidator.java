package ru.hh.school.analyst.ai.usecase.review.validation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import ru.hh.school.analyst.ai.gate.SemanticValidator;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;

import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Проверяет, что цитаты из вердикта действительно встречаются в ответе кандидата.
 *
 * <p>Самая дешёвая из осмысленных защит от галлюцинаций: если модель приводит цитату, которой в
 * ответе нет, значит судила она не по тексту, и остальным её выводам верить незачем. Обычное
 * вхождение подстроки ловит именно тот класс ошибок, который опаснее всего в этой задаче —
 * уверенную оценку выдуманного содержания.
 *
 * <p>Порог мягкий и настраиваемый: модель может слегка переформатировать цитату, и требовать
 * стопроцентного совпадения означало бы гонять каскад вхолостую на корректных разборах.
 * Фактическая доля пишется в лог всегда — по ней и предстоит подобрать порог, когда наберётся
 * статистика.
 */
public class EvidenceValidator implements SemanticValidator<AiReviewVerdict> {

  private static final Logger logger = LoggerFactory.getLogger(EvidenceValidator.class);

  private static final Pattern WHITESPACE = Pattern.compile("\\s+");

  private final String comparableAnswerText;
  private final double minGroundedRatio;
  private final int minQuoteLength;

  public EvidenceValidator(String normalizedAnswerText, double minGroundedRatio, int minQuoteLength) {
    this.comparableAnswerText = collapseWhitespace(normalizedAnswerText);
    this.minGroundedRatio = minGroundedRatio;
    this.minQuoteLength = minQuoteLength;
  }

  /**
   * Сравнение идёт по тексту со схлопнутыми пробелами.
   *
   * <p>Модели переносят строки и выравнивают отступы по-своему даже когда добросовестно копируют
   * фрагмент. Требовать побайтового совпадения значило бы браковать корректные разборы из-за
   * перевода строки, при этом от выдуманной цитаты такая строгость всё равно не защищает лучше:
   * несуществующий текст не найдётся ни в каком виде.
   */
  private static String collapseWhitespace(String text) {
    return text == null ? "" : WHITESPACE.matcher(text).replaceAll(" ").strip();
  }

  @Override
  public Optional<String> check(AiReviewVerdict verdict) {
    List<String> quotes = verdict.criteria().stream()
        .map(AiReviewVerdict.Criterion::evidence)
        .map(EvidenceValidator::collapseWhitespace)
        .filter(quote -> quote.length() >= minQuoteLength)
        .toList();

    if (quotes.isEmpty()) {
      logger.atInfo()
          .addKeyValue("criteria", verdict.criteria().size())
          .log("ai.review.evidence.no_verifiable_quotes");
      return Optional.of("Verdict contains no verifiable quotes from the answer");
    }

    long grounded = quotes.stream()
        .filter(comparableAnswerText::contains)
        .count();
    double ratio = (double) grounded / quotes.size();

    logger.atInfo()
        .addKeyValue("quotes", quotes.size())
        .addKeyValue("grounded", grounded)
        .addKeyValue("ratio", ratio)
        .addKeyValue("threshold", minGroundedRatio)
        .log("ai.review.evidence.measured");

    if (ratio < minGroundedRatio) {
      return Optional.of("Only %d of %d quotes were found in the answer".formatted(grounded, quotes.size()));
    }

    return Optional.empty();
  }
}
