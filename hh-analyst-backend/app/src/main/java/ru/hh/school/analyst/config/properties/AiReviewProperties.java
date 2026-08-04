package ru.hh.school.analyst.config.properties;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Пороги предварительной проверки открытых заданий.
 *
 * <p>Все значения выставлены умозрительно: на момент написания реальных ответов не существовало,
 * калибровать было не на чем. Поэтому они и живут в конфигурации, а не в коде — когда пойдут
 * первые ответы, подбирать придётся по факту, и цена правки должна быть равна рестарту, а не
 * релизу.
 *
 * <p>Стартовые значения намеренно мягкие. Ошибки здесь несимметричны: лишний прогон слабого
 * ответа стоит немного квоты, а отказ по нормальному ответу ревьювер видит как неработающую
 * фичу. Ужесточать по накопленным данным дешевле, чем возвращать доверие.
 *
 * <p>Границы проверяются на старте приложения. Раз пороги правятся через переменные окружения,
 * опечатка вроде {@code 34} вместо {@code 0.34} вероятна, а проявилась бы она молчаливой
 * отбраковкой всех до единого вердиктов — то есть выглядела бы как неработающая модель.
 *
 * @param minRubricLength    ниже этого схема оценивания вырождается в «оцените ответ»
 * @param minAnswerLength    порог, ниже которого ответ считается отпиской
 * @param maxAttachmentChars предел на материалы задания; они попадают в кешируемый префикс,
 *                           поэтому режутся по фиксированной границе, а не по бюджету провайдера
 * @param minGroundedRatio   какая доля цитат должна найтись в ответе, чтобы вердикт приняли
 * @param minQuoteLength     короче этого фрагменты совпадают случайно и ничего не подтверждают
 * @param weakScoreCeiling   доля максимального балла, выше которой вердикт WEAK противоречит баллу
 * @param strongScoreFloor   доля максимального балла, ниже которой вердикт STRONG противоречит баллу
 */
@Validated
@ConfigurationProperties(prefix = "app.ai.review")
public record AiReviewProperties(
    @Positive int minRubricLength,
    @Positive int minAnswerLength,
    @Positive int maxAttachmentChars,
    @DecimalMin("0.0") @DecimalMax("1.0") double minGroundedRatio,
    @Positive int minQuoteLength,
    @DecimalMin("0.0") @DecimalMax("1.0") double weakScoreCeiling,
    @DecimalMin("0.0") @DecimalMax("1.0") double strongScoreFloor
) {
}
