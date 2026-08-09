package ru.hh.school.analyst.ai.usecase.review;

import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Помнит, по каким ответам проверка идёт прямо сейчас.
 *
 * <p>Нужен, потому что проверка запускается из двух мест: автоматически при сдаче ответа и вручную
 * администратором. Без такой памяти два администратора, открывшие одного кандидата, запустили бы
 * две проверки одновременно, а результат второй затёр бы первый — при этом обе сожгли бы квоту.
 *
 * <p>Вторая попытка не ставится в очередь, а получает отказ с понятным сообщением: ждать
 * непонятно сколько хуже, чем сразу сказать, что проверка уже идёт.
 *
 * <p>Состояние живёт в памяти процесса. При нескольких экземплярах приложения одновременный запуск
 * с разных узлов не поймается — но и цена этого невелика: лишний вердикт в истории, из которой
 * администратор всё равно выбирает нужный.
 */
@Component
public class ReviewInProgressRegistry {

  private final Set<Long> inProgress = ConcurrentHashMap.newKeySet();

  /**
   * Пытается занять ответ под проверку.
   *
   * @return false, если проверка этого ответа уже идёт
   */
  public boolean tryAcquire(Long answerId) {
    return inProgress.add(answerId);
  }

  public void release(Long answerId) {
    inProgress.remove(answerId);
  }

  public boolean isInProgress(Long answerId) {
    return inProgress.contains(answerId);
  }
}
