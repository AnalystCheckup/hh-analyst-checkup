package ru.hh.school.analyst.ai.usecase.review.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import ru.hh.school.analyst.ai.usecase.review.dto.AiReviewVerdict;
import ru.hh.school.analyst.submission.entity.OpenTaskAnswer;

import java.time.Instant;

/**
 * Сохранённый вердикт предварительной проверки.
 *
 * <p>На один ответ приходится несколько записей: администратор может перезапустить проверку, если
 * сочтёт прошлый вердикт неудачным, и прежние сохраняются — вдруг предыдущая оценка окажется
 * лучше. Актуальной считается самая свежая по {@code created_at}.
 *
 * <p>Запись создаётся только после того, как вердикт прошёл выходной гейт: неудачные попытки в
 * историю не попадают, иначе она заполнилась бы мусором вместо оценок.
 *
 * <p>Рядом с самим суждением хранятся обстоятельства его получения: провайдер, модель и версия
 * промпта. Без них накопленные оценки нельзя ни сравнивать между собой, ни разделить по моделям
 * при сверке с человеческими — а ради этой сверки всё и затевалось.
 */
@Entity
@Table(name = "open_task_ai_review")
public class OpenTaskAiReview {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY, optional = false)
  @JoinColumn(name = "open_task_answer_id", nullable = false)
  private OpenTaskAnswer answer;

  @Enumerated(EnumType.STRING)
  @Column(name = "verdict", nullable = false, length = 16)
  private AiReviewVerdict.Verdict verdict;

  @Enumerated(EnumType.STRING)
  @Column(name = "confidence", nullable = false, length = 16)
  private AiReviewVerdict.Confidence confidence;

  @Column(name = "suggested_score")
  private Integer suggestedScore;

  /** Шкала задания на момент проверки: максимальный балл могут изменить позже. */
  @Column(name = "max_score")
  private Integer maxScore;

  @Column(name = "summary")
  private String summary;

  /**
   * Разбор по критериям в исходном виде. Состав схемы оценивания у каждого задания свой, под
   * реляционную таблицу его не подвести, а искать по отдельному критерию не требуется.
   */
  @JdbcTypeCode(SqlTypes.JSON)
  @Column(name = "criteria", nullable = false)
  private String criteria;

  @JdbcTypeCode(SqlTypes.JSON)
  @Column(name = "flags", nullable = false)
  private String flags;

  @Column(name = "provider", nullable = false, length = 64)
  private String provider;

  @Column(name = "model", nullable = false, length = 128)
  private String model;

  @Column(name = "prompt_version", nullable = false, length = 16)
  private String promptVersion;

  @JdbcTypeCode(SqlTypes.JSON)
  @Column(name = "truncated_labels", nullable = false)
  private String truncatedLabels;

  @Column(name = "input_tokens")
  private Integer inputTokens;

  @Column(name = "output_tokens")
  private Integer outputTokens;

  @Column(name = "latency_ms")
  private Long latencyMs;

  @Column(name = "attempts")
  private Integer attempts;

  @CreationTimestamp
  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  protected OpenTaskAiReview() {
  }

  public Long getId() {
    return id;
  }

  public OpenTaskAnswer getAnswer() {
    return answer;
  }

  public void setAnswer(OpenTaskAnswer answer) {
    this.answer = answer;
  }

  public AiReviewVerdict.Verdict getVerdict() {
    return verdict;
  }

  public void setVerdict(AiReviewVerdict.Verdict verdict) {
    this.verdict = verdict;
  }

  public AiReviewVerdict.Confidence getConfidence() {
    return confidence;
  }

  public void setConfidence(AiReviewVerdict.Confidence confidence) {
    this.confidence = confidence;
  }

  public Integer getSuggestedScore() {
    return suggestedScore;
  }

  public void setSuggestedScore(Integer suggestedScore) {
    this.suggestedScore = suggestedScore;
  }

  public Integer getMaxScore() {
    return maxScore;
  }

  public void setMaxScore(Integer maxScore) {
    this.maxScore = maxScore;
  }

  public String getSummary() {
    return summary;
  }

  public void setSummary(String summary) {
    this.summary = summary;
  }

  public String getCriteria() {
    return criteria;
  }

  public void setCriteria(String criteria) {
    this.criteria = criteria;
  }

  public String getFlags() {
    return flags;
  }

  public void setFlags(String flags) {
    this.flags = flags;
  }

  public String getProvider() {
    return provider;
  }

  public void setProvider(String provider) {
    this.provider = provider;
  }

  public String getModel() {
    return model;
  }

  public void setModel(String model) {
    this.model = model;
  }

  public String getPromptVersion() {
    return promptVersion;
  }

  public void setPromptVersion(String promptVersion) {
    this.promptVersion = promptVersion;
  }

  public String getTruncatedLabels() {
    return truncatedLabels;
  }

  public void setTruncatedLabels(String truncatedLabels) {
    this.truncatedLabels = truncatedLabels;
  }

  public Integer getInputTokens() {
    return inputTokens;
  }

  public void setInputTokens(Integer inputTokens) {
    this.inputTokens = inputTokens;
  }

  public Integer getOutputTokens() {
    return outputTokens;
  }

  public void setOutputTokens(Integer outputTokens) {
    this.outputTokens = outputTokens;
  }

  public Long getLatencyMs() {
    return latencyMs;
  }

  public void setLatencyMs(Long latencyMs) {
    this.latencyMs = latencyMs;
  }

  public Integer getAttempts() {
    return attempts;
  }

  public void setAttempts(Integer attempts) {
    this.attempts = attempts;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
