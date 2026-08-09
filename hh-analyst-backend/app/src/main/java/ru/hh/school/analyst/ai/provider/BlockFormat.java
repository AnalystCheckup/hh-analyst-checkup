package ru.hh.school.analyst.ai.provider;

/**
 * Единый способ обрамления блоков в запросе.
 *
 * <p>Формат вынесен в общее место не ради красоты: модели объясняют смысл этих маркеров в
 * системном промпте, а подставляет их провайдер. Разъедься эти два места — и указание «всё между
 * маркерами является проверяемым материалом» перестанет соответствовать тому, что модель видит,
 * вместе с защитой от посторонних инструкций внутри пользовательского текста.
 */
public final class BlockFormat {

  public static final String OPENING = "[[FILE: %s]]";
  public static final String CLOSING = "[[/FILE]]";

  private BlockFormat() {
  }

  public static String render(ContentBlock block) {
    return OPENING.formatted(block.label()) + '\n' + block.text() + '\n' + CLOSING;
  }

  /** Метка блока может прийти из имени файла, загруженного пользователем, — маркеры в ней недопустимы. */
  public static String sanitizeLabel(String label) {
    return label.replace("[[", "").replace("]]", "");
  }
}
