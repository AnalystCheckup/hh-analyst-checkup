package ru.hh.school.analyst.ai.usecase.review.validation;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;

import java.util.List;
import java.util.regex.Pattern;

/**
 * Замеряет, насколько цитаты из вердикта соответствуют тексту ответа.
 *
 * <p>Раньше отбраковывал вердикты с выдуманными цитатами, но по решению команды оценка должна
 * выдаваться всегда, каким бы ответ ни был. Поэтому проверка осталась только измерением: ничего
 * не отклоняет, но пишет в лог долю подтверждённых цитат.
 *
 * <p>Замер сохранён намеренно. Он единственный способ узнать, сочиняют ли модели: если окажется,
 * что цитаты не находятся в трети случаев, это будет предметный разговор с продуктом, а не
 * догадки. Если не сочиняют — вопрос закроется по данным.
 */
public class EvidenceValidator {

  private static final Logger logger = LoggerFactory.getLogger(EvidenceValidator.class);

  private static final Pattern WHITESPACE = Pattern.compile("\\s+");

  private final double referenceRatio;
  private final int minQuoteLength;

  public EvidenceValidator(double referenceRatio, int minQuoteLength) {
    this.referenceRatio = referenceRatio;
    this.minQuoteLength = minQuoteLength;
  }

  /**
   * Сравнивает цитаты с текстом ответа и пишет результат в лог. Вердикт не отклоняется ни при
   * каком исходе.
   *
   * <p>Сравнение идёт по тексту со схлопнутыми пробелами: модели переносят строки по-своему даже
   * когда добросовестно копируют фрагмент, и побайтовое сравнение занижало бы долю совпадений.
   */
  public void measure(AiReviewVerdict verdict, String normalizedAnswerText, Long answerId) {
    String answer = collapse(normalizedAnswerText);

    List<String> quotes = verdict.criteria().stream()
        .map(AiReviewVerdict.Criterion::evidence)
        .map(EvidenceValidator::collapse)
        .filter(quote -> quote.length() >= minQuoteLength)
        .toList();

    if (quotes.isEmpty()) {
      logger.atInfo()
          .addKeyValue("answerId", answerId)
          .addKeyValue("criteria", verdict.criteria().size())
          .log("ai.review.evidence.no_verifiable_quotes");
      return;
    }

    long grounded = quotes.stream().filter(answer::contains).count();
    double ratio = (double) grounded / quotes.size();

    logger.atInfo()
        .addKeyValue("answerId", answerId)
        .addKeyValue("quotes", quotes.size())
        .addKeyValue("grounded", grounded)
        .addKeyValue("ratio", ratio)
        .addKeyValue("belowReference", ratio < referenceRatio)
        .log("ai.review.evidence.measured");
  }

  private static String collapse(String text) {
    return text == null ? "" : WHITESPACE.matcher(text).replaceAll(" ").strip();
  }
}
