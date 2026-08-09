package ru.hh.school.analyst.ai.provider;

/**
 * Вытесняемая часть запроса.
 *
 * <p>Когда запрос не помещается в бюджет, провайдер урезает блоки по {@code evictionPriority},
 * не зная, что именно в них лежит. Смысл содержимого и порядок вытеснения задаёт вызывающий
 * use case — так провайдер остаётся независимым от предметной области.
 *
 * @param label            метка для трассировки, обычно имя файла
 * @param evictionPriority 0 — не вытеснять никогда; чем больше, тем раньше блок пойдёт под нож
 * @param minRetainedChars сколько символов оставить при усечении; 0 — блок можно выбросить целиком
 */
public record ContentBlock(
    String label,
    String text,
    int evictionPriority,
    int minRetainedChars
) {

  public ContentBlock {
    if (label == null || label.isBlank()) {
      throw new IllegalArgumentException("Block label is required");
    }
    if (text == null) {
      throw new IllegalArgumentException("Block text is required");
    }
    if (evictionPriority < 0 || minRetainedChars < 0) {
      throw new IllegalArgumentException("Priority and retained chars must be non-negative");
    }
  }

  public boolean pinned() {
    return evictionPriority == 0;
  }
}
