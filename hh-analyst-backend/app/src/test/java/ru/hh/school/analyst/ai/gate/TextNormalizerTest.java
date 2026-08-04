package ru.hh.school.analyst.ai.gate;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class TextNormalizerTest {

  private final TextNormalizer normalizer = new TextNormalizer();

  @Test
  @DisplayName("Отступы кода переживают нормализацию: в Python они часть синтаксиса")
  void preservesIndentationInPlainMode() {
    String code = "def rate(total, ok):\n    if total == 0:\n        return 0\n    return ok / total";

    assertThat(normalizer.normalizePlain(code)).isEqualTo(code);
  }

  @Test
  @DisplayName("Структура Markdown сохраняется: по ней модель идёт по критериям")
  void keepsMarkdownStructure() {
    String rubric = "## Критерий 1\n- корректность запроса\n- обоснование выборки";

    assertThat(normalizer.normalizeMarkup(rubric)).isEqualTo(rubric);
  }

  @Test
  @DisplayName("Из ссылок остаётся текст, URL выбрасывается")
  void dropsLinkTargets() {
    String text = "Методика описана в [документации проекта](https://example.com/very/long/path?x=1).";

    assertThat(normalizer.normalizeMarkup(text))
        .isEqualTo("Методика описана в документации проекта.");
  }

  @Test
  @DisplayName("Команды LaTeX заменяются юникодом, незнакомые остаются нетронутыми")
  void replacesKnownLatexCommands() {
    String formula = "$\\alpha \\times \\beta \\le \\frac{a}{b}$";

    assertThat(normalizer.normalizeMarkup(formula)).isEqualTo("$α × β ≤ \\frac{a}{b}$");
  }

  @Test
  @DisplayName("Содержимое ограждённого блока кода не трогается даже в режиме разметки")
  void doesNotTouchFencedCode() {
    String text = "Решение:\n\n```python\ndef f():\n    return 1\n```";

    assertThat(normalizer.normalizeMarkup(text)).contains("    return 1");
  }

  @Test
  @DisplayName("Невидимые символы вычищаются: через них прячут инструкции в PDF")
  void removesInvisibleCharacters() {
    String text = "Ответ​ кандидата﻿ готов";

    assertThat(normalizer.normalizePlain(text)).isEqualTo("Ответ кандидата готов");
  }

  @Test
  @DisplayName("Нормализация идемпотентна: цитаты сверяются с уже нормализованным текстом")
  void isIdempotent() {
    String messy = "# Заголовок  \n\n\n\nСм. [ссылку](https://example.com)  и  $\\alpha$.\n"
        + "<!-- комментарий -->\n---\n- пункт   списка";

    String once = normalizer.normalizeMarkup(messy);
    assertThat(normalizer.normalizeMarkup(once)).isEqualTo(once);

    String plainOnce = normalizer.normalizePlain(messy);
    assertThat(normalizer.normalizePlain(plainOnce)).isEqualTo(plainOnce);
  }
}
