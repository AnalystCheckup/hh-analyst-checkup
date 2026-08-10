package ru.hh.school.analyst.ai;

import com.tngtech.archunit.core.importer.ImportOption;
import com.tngtech.archunit.junit.AnalyzeClasses;
import com.tngtech.archunit.junit.ArchTest;
import com.tngtech.archunit.lang.ArchRule;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;

/**
 * Защищает границу, ради которой пакет {@code ai} выделен отдельно.
 *
 * <p>Договорённость «инфраструктура не знает предметной области» живёт ровно до первого спешащего
 * коммита: лишний импорт не бросается в глаза на ревью, а через пару месяцев граница размыта и
 * вынести общий код уже некуда. Правило переводит договорённость в проверяемое утверждение.
 */
@AnalyzeClasses(packages = "ru.hh.school.analyst", importOptions = ImportOption.DoNotIncludeTests.class)
class AiArchitectureTest {

  private static final String[] DOMAIN_PACKAGES = {
      "ru.hh.school.analyst.task..",
      "ru.hh.school.analyst.submission..",
      "ru.hh.school.analyst.review..",
      "ru.hh.school.analyst.assignment..",
      "ru.hh.school.analyst.candidate..",
      "ru.hh.school.analyst.storage..",
      "ru.hh.school.analyst.mail..",
      "ru.hh.school.analyst.setting.."
  };

  private static final String[] AI_INFRASTRUCTURE_PACKAGES = {
      "ru.hh.school.analyst.ai.provider..",
      "ru.hh.school.analyst.ai.gate..",
      "ru.hh.school.analyst.ai.orchestration.."
  };

  @ArchTest
  static final ArchRule infrastructureDoesNotDependOnDomain = noClasses()
      .that().resideInAnyPackage(AI_INFRASTRUCTURE_PACKAGES)
      .should().dependOnClassesThat().resideInAnyPackage(DOMAIN_PACKAGES)
      .because("providers, gates and the orchestrator must be reusable by any scenario, "
          + "and a dependency on review entities would tie them to a single one");

  @ArchTest
  static final ArchRule infrastructureDoesNotDependOnUseCases = noClasses()
      .that().resideInAnyPackage(AI_INFRASTRUCTURE_PACKAGES)
      .should().dependOnClassesThat().resideInAnyPackage("ru.hh.school.analyst.ai.usecase..")
      .because("dependencies point from scenario to mechanism: a new scenario must be added "
          + "as a package under usecase without touching provider and gate");
}
