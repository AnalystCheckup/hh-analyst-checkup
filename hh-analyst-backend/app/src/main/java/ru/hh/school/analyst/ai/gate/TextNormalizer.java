package ru.hh.school.analyst.ai.gate;

import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.function.UnaryOperator;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Приведение текста к каноническому виду перед отправкой в модель.
 *
 * <p>Два режима, и путать их нельзя. {@link #normalizePlain} сохраняет отступы и потому годится
 * для кода и ноутбуков. {@link #normalizeMarkup} дополнительно чистит Markdown и LaTeX и
 * схлопывает пробелы внутри строк — для Python это разрушительно, поэтому режим выбирается
 * по типу блока, а не по удобству.
 *
 * <p>Разметку при этом вычищаем выборочно. Заголовки и списки в схеме оценивания задают модели
 * структуру критериев и удаляются только вместе с качеством суждения; выбрасывается лишь то,
 * что не несёт смысла: URL внутри ссылок, комментарии, оформительские команды LaTeX.
 *
 * <p>Обе операции идемпотентны — повторное применение ничего не меняет. Это обязательное
 * свойство: проверка цитат из ответа модели идёт против уже нормализованного текста, и
 * расхождение версий приводило бы к ложной отбраковке корректных ответов.
 */
@Component
public class TextNormalizer {

  private static final Pattern LINE_ENDINGS = Pattern.compile("\\r\\n|\\r");
  /** Невидимые форматирующие символы: нулевой ширины, BOM, маркеры направления письма. */
  private static final Pattern INVISIBLE = Pattern.compile("\\p{Cf}");
  private static final Pattern CONTROL = Pattern.compile("[\\p{Cc}&&[^\\n\\t]]");
  private static final Pattern TRAILING_SPACES = Pattern.compile("(?m)[ \\t]+$");
  private static final Pattern EXTRA_BLANK_LINES = Pattern.compile("\\n{3,}");

  private static final Pattern CODE_FENCE = Pattern.compile("(?s)```.*?```");
  private static final Pattern HTML_COMMENT = Pattern.compile("(?s)<!--.*?-->");
  private static final Pattern MARKDOWN_IMAGE = Pattern.compile("!\\[([^\\]]*)]\\([^)]*\\)");
  private static final Pattern MARKDOWN_LINK = Pattern.compile("\\[([^\\]]+)]\\([^)]*\\)");
  private static final Pattern MARKDOWN_RULE = Pattern.compile("(?m)^[ \\t]*(?:-{3,}|\\*{3,}|_{3,})[ \\t]*$");
  /** Пробельные команды LaTeX: чистое оформление, смысла не несут. */
  private static final Pattern LATEX_SPACING = Pattern.compile("\\\\[,;!:]");
  private static final Pattern LATEX_COMMAND = Pattern.compile("\\\\([a-zA-Z]+)");
  /** Схлопывание только внутри строки: ведущие отступы значимы для вложенных списков. */
  private static final Pattern INNER_SPACES = Pattern.compile("(?<=\\S)[ \\t]{2,}");

  /**
   * Команды LaTeX, у которых есть однозначный эквивалент в юникоде. Токенизатор дробит
   * {@code \alpha} на несколько токенов, а «α» обычно укладывается в один, при этом модель
   * читает их одинаково. Команды вне списка (\frac, индексы) остаются нетронутыми — там смысл.
   */
  private static final Map<String, String> LATEX_REPLACEMENTS = Map.ofEntries(
      Map.entry("left", ""), Map.entry("right", ""), Map.entry("displaystyle", ""),
      Map.entry("quad", " "), Map.entry("qquad", " "),
      Map.entry("alpha", "α"), Map.entry("beta", "β"), Map.entry("gamma", "γ"),
      Map.entry("delta", "δ"), Map.entry("Delta", "Δ"), Map.entry("epsilon", "ε"),
      Map.entry("theta", "θ"), Map.entry("lambda", "λ"), Map.entry("mu", "μ"),
      Map.entry("pi", "π"), Map.entry("rho", "ρ"), Map.entry("sigma", "σ"),
      Map.entry("Sigma", "Σ"), Map.entry("phi", "φ"), Map.entry("omega", "ω"),
      Map.entry("Omega", "Ω"),
      Map.entry("times", "×"), Map.entry("cdot", "·"), Map.entry("div", "÷"),
      Map.entry("pm", "±"), Map.entry("mp", "∓"),
      Map.entry("le", "≤"), Map.entry("leq", "≤"), Map.entry("ge", "≥"),
      Map.entry("geq", "≥"), Map.entry("ne", "≠"), Map.entry("neq", "≠"),
      Map.entry("approx", "≈"), Map.entry("equiv", "≡"), Map.entry("propto", "∝"),
      Map.entry("to", "→"), Map.entry("rightarrow", "→"), Map.entry("leftarrow", "←"),
      Map.entry("Rightarrow", "⇒"), Map.entry("Leftrightarrow", "⇔"),
      Map.entry("infty", "∞"), Map.entry("sum", "∑"), Map.entry("prod", "∏"),
      Map.entry("int", "∫"), Map.entry("sqrt", "√"), Map.entry("partial", "∂"),
      Map.entry("in", "∈"), Map.entry("notin", "∉"), Map.entry("subset", "⊂"),
      Map.entry("cup", "∪"), Map.entry("cap", "∩"),
      Map.entry("forall", "∀"), Map.entry("exists", "∃"), Map.entry("neg", "¬"),
      Map.entry("ldots", "…"), Map.entry("dots", "…"), Map.entry("cdots", "…")
  );

  /**
   * Безопасный минимум: переводы строк, невидимые и управляющие символы, хвостовые пробелы.
   * Отступы в начале строк сохраняются, поэтому режим применим к коду и ноутбукам.
   */
  public String normalizePlain(String text) {
    if (text == null || text.isBlank()) {
      return "";
    }

    String result = LINE_ENDINGS.matcher(text).replaceAll("\n");
    result = INVISIBLE.matcher(result).replaceAll("");
    result = CONTROL.matcher(result).replaceAll("");
    result = TRAILING_SPACES.matcher(result).replaceAll("");
    result = EXTRA_BLANK_LINES.matcher(result).replaceAll("\n\n");

    return result.strip();
  }

  /**
   * Полная нормализация для прозы, условий заданий и схем оценивания: к безопасному минимуму
   * добавляется чистка Markdown и LaTeX. Содержимое ограждённых блоков кода не трогается.
   */
  public String normalizeMarkup(String text) {
    if (text == null || text.isBlank()) {
      return "";
    }

    String result = normalizePlain(text);
    result = applyOutsideCodeFences(result, this::stripMarkupNoise);
    result = TRAILING_SPACES.matcher(result).replaceAll("");
    result = EXTRA_BLANK_LINES.matcher(result).replaceAll("\n\n");

    return result.strip();
  }

  private String stripMarkupNoise(String segment) {
    String result = HTML_COMMENT.matcher(segment).replaceAll("");
    // Картинки разбираем раньше ссылок: иначе шаблон ссылки съест их синтаксис наполовину.
    result = MARKDOWN_IMAGE.matcher(result).replaceAll(match ->
        "[изображение: " + Matcher.quoteReplacement(match.group(1)) + "]");
    result = MARKDOWN_LINK.matcher(result).replaceAll(match -> Matcher.quoteReplacement(match.group(1)));
    result = MARKDOWN_RULE.matcher(result).replaceAll("");
    result = LATEX_SPACING.matcher(result).replaceAll("");
    result = replaceLatexCommands(result);
    result = INNER_SPACES.matcher(result).replaceAll(" ");

    return result;
  }

  private String replaceLatexCommands(String text) {
    return LATEX_COMMAND.matcher(text).replaceAll(match -> {
      String replacement = LATEX_REPLACEMENTS.get(match.group(1));
      return Matcher.quoteReplacement(replacement == null ? match.group() : replacement);
    });
  }

  /**
   * Применяет преобразование ко всему, кроме ограждённых блоков кода: схлопывание пробелов
   * внутри {@code ```} сломало бы отступы примеров, которые часто и есть суть критерия.
   */
  private String applyOutsideCodeFences(String text, UnaryOperator<String> transform) {
    Matcher matcher = CODE_FENCE.matcher(text);
    StringBuilder result = new StringBuilder();
    int lastEnd = 0;

    while (matcher.find()) {
      result.append(transform.apply(text.substring(lastEnd, matcher.start())));
      result.append(matcher.group());
      lastEnd = matcher.end();
    }
    result.append(transform.apply(text.substring(lastEnd)));

    return result.toString();
  }
}
