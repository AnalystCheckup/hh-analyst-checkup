package ru.hh.school.analyst.ai.usecase.review.dto;

/**
 * Тип содержимого в ответе кандидата.
 *
 * <p>Несёт два решения, которые принимает предметная область, а не провайдер: как нормализовать
 * текст и чем жертвовать первым при нехватке бюджета.
 *
 * <p>Порядок вытеснения — от таблиц к прозе. Табличные выгрузки занимают больше всего места и
 * несут меньше всего суждения: по нескольким строкам видно, что кандидат сделал, а остальные
 * тысячи строк модели ничего не добавляют. Проза не вытесняется никогда — в задании без кода
 * это вообще весь ответ.
 *
 * @param evictionPriority      0 — не вытеснять; чем больше, тем раньше блок пойдёт под нож
 * @param minRetainedChars      сколько символов оставить при усечении
 * @param preservesIndentation  true — нормализовать щадяще, отступы значимы
 */
public enum BlockKind {

  PROSE(0, 0, false),
  CODE(2, 800, true),
  NOTEBOOK(3, 400, true),
  TABULAR(4, 200, false);

  private final int evictionPriority;
  private final int minRetainedChars;
  private final boolean preservesIndentation;

  BlockKind(int evictionPriority, int minRetainedChars, boolean preservesIndentation) {
    this.evictionPriority = evictionPriority;
    this.minRetainedChars = minRetainedChars;
    this.preservesIndentation = preservesIndentation;
  }

  public int evictionPriority() {
    return evictionPriority;
  }

  public int minRetainedChars() {
    return minRetainedChars;
  }

  /** Для кода схлопывание пробелов недопустимо: в Python отступ — часть синтаксиса. */
  public boolean preservesIndentation() {
    return preservesIndentation;
  }
}
