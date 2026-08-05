package ru.hh.school.analyst.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.mail.MailSendException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import ru.hh.school.analyst.ai.usecase.review.AiReviewAlreadyRunningException;
import ru.hh.school.analyst.ai.usecase.review.AiReviewNotPossibleException;
import ru.hh.school.analyst.ai.usecase.review.AiReviewUnavailableException;
import ru.hh.school.analyst.ai.usecase.review.controller.AiReviewNotFoundException;
import ru.hh.school.analyst.ai.usecase.review.OpenTaskAnswerNotFoundException;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentConflictException;
import ru.hh.school.analyst.assignment.exception.CandidateTaskAssignmentNotFoundException;
import ru.hh.school.analyst.assignment.exception.TestIsFinishedException;
import ru.hh.school.analyst.candidate.exception.AdminDisableException;
import ru.hh.school.analyst.candidate.exception.CandidateDisableException;
import ru.hh.school.analyst.candidate.exception.CandidateNameLockedException;
import ru.hh.school.analyst.candidate.exception.CandidateSelectionResultException;
import ru.hh.school.analyst.candidate.exception.CvAccessException;
import ru.hh.school.analyst.candidate.exception.CvRequestValidationException;
import ru.hh.school.analyst.candidate.exception.CvValidationException;
import ru.hh.school.analyst.candidate.exception.InvalidAgeRangeException;
import ru.hh.school.analyst.candidate.exception.UserAlreadyExistsException;
import ru.hh.school.analyst.candidate.exception.UserNotFoundException;
import ru.hh.school.analyst.university.exception.UniversityNotFoundException;
import ru.hh.school.analyst.candidate.exception.ProfileIsNotCompletedException;
import ru.hh.school.analyst.exception.dto.ErrorResponse;
import ru.hh.school.analyst.mail.exception.MailFormattingException;
import ru.hh.school.analyst.review.exception.ReviewAlreadyExistsException;
import ru.hh.school.analyst.review.exception.ReviewNotFoundException;
import ru.hh.school.analyst.review.exception.ReviewValidationException;
import ru.hh.school.analyst.setting.exception.DeadlineExpiredException;
import ru.hh.school.analyst.setting.exception.SelectionNotStartedException;
import ru.hh.school.analyst.setting.exception.SettingsLockedException;
import ru.hh.school.analyst.setting.exception.SelectionAlreadyStartedException;
import ru.hh.school.analyst.setting.exception.SettingNotFoundException;
import ru.hh.school.analyst.storage.exception.FileProcessingException;
import ru.hh.school.analyst.storage.exception.FileRecordNotFoundException;
import ru.hh.school.analyst.submission.exception.AnswersAlreadySubmittedException;
import ru.hh.school.analyst.submission.exception.BusinessRuleSubmissionViolationException;
import ru.hh.school.analyst.submission.exception.DraftAnswerNotFoundException;
import ru.hh.school.analyst.submission.exception.SubmissionNotFoundException;
import ru.hh.school.analyst.task.exception.TaskNotFoundException;
import ru.hh.school.analyst.task.exception.TaskValidationException;
import ru.hh.school.analyst.task.exception.TestAnswerOptionNotFoundException;
import org.springframework.security.access.AccessDeniedException;

import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {
  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ErrorResponse> handleValidation(
      MethodArgumentNotValidException exception,
      HttpServletRequest request
  ) {
    List<ErrorResponse.FieldError> fieldErrors = exception.getBindingResult()
        .getFieldErrors()
        .stream()
        .map(fieldError -> new ErrorResponse.FieldError(
            fieldError.getField(),
            fieldError.getDefaultMessage()
        ))
        .toList();

    ErrorResponse response = ErrorResponse.withFieldErrors(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        "Request validation failed",
        request.getRequestURI(),
        fieldErrors
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(FileRecordNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleFileNotFound(
      FileRecordNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        "File not found",
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(MaxUploadSizeExceededException.class)
  public ResponseEntity<ErrorResponse> handleMaxUploadSizeExceeded(
      MaxUploadSizeExceededException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.PAYLOAD_TOO_LARGE.value(),
        HttpStatus.PAYLOAD_TOO_LARGE.getReasonPhrase(),
        "Uploaded file exceeds the maximum allowed size",
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.PAYLOAD_TOO_LARGE)
        .body(response);
  }

  @ExceptionHandler(TaskNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleTaskNotFound(
      TaskNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(TaskValidationException.class)
  public ResponseEntity<ErrorResponse> handleTaskValidation(
      TaskValidationException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(UserNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleUserNotFound(
      UserNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(UniversityNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleUniversityNotFound(
      UniversityNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(SubmissionNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleSubmissionNotFound(
      SubmissionNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(BusinessRuleSubmissionViolationException.class)
  public ResponseEntity<ErrorResponse> handleInvalidAnswerStatus(
      BusinessRuleSubmissionViolationException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(AnswersAlreadySubmittedException.class)
  public ResponseEntity<ErrorResponse> handleAnswersAlreadySubmitted(
      AnswersAlreadySubmittedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(DraftAnswerNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleDraftAnswerNotFound(
      DraftAnswerNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(CvRequestValidationException.class)
  public ResponseEntity<ErrorResponse> handleCvRequestValidation(
      CvRequestValidationException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(CvValidationException.class)
  public ResponseEntity<ErrorResponse> handleCvValidation(
      CvValidationException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(ProfileIsNotCompletedException.class)
  public ResponseEntity<ErrorResponse> handleProfileIsNotCompleted(
      ProfileIsNotCompletedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(CvAccessException.class)
  public ResponseEntity<ErrorResponse> handleCvAccess(
      CvAccessException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(MailSendException.class)
  public ResponseEntity<ErrorResponse> handleMailSend(
      MailSendException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.SERVICE_UNAVAILABLE.value(),
        HttpStatus.SERVICE_UNAVAILABLE.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.SERVICE_UNAVAILABLE)
        .body(response);
  }

  @ExceptionHandler(MailFormattingException.class)
  public ResponseEntity<ErrorResponse> handleMailFormatting(
      MailFormattingException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(MethodArgumentTypeMismatchException.class)
  public ResponseEntity<ErrorResponse> handleMethodArgumentTypeMismatch(
      MethodArgumentTypeMismatchException exception,
      HttpServletRequest request
  ) {
    String message = buildTypeMismatchMessage(exception);

    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        message,
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  private String buildTypeMismatchMessage(
      MethodArgumentTypeMismatchException exception
  ) {
    Class<?> requiredType = exception.getRequiredType();

    if (requiredType != null && requiredType.isEnum()) {
      String allowedValues = Arrays.stream(requiredType.getEnumConstants())
          .map(Object::toString)
          .collect(Collectors.joining(", "));

      return "Invalid value '%s' for parameter '%s'. Allowed values: %s"
          .formatted(
              exception.getValue(),
              exception.getName(),
              allowedValues
          );
    }

    return "Invalid value '%s' for parameter '%s'"
        .formatted(
            exception.getValue(),
            exception.getName()
        );
  }

  @ExceptionHandler(HandlerMethodValidationException.class)
  public ResponseEntity<ErrorResponse> handleMethodValidation(
      HandlerMethodValidationException exception,
      HttpServletRequest request
  ) {
    String message = exception.getAllErrors()
        .stream()
        .map(MessageSourceResolvable::getDefaultMessage)
        .filter(Objects::nonNull)
        .distinct()
        .collect(Collectors.joining("; "));

    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        message.isBlank()
            ? "Request parameter validation failed"
            : message,
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(FileProcessingException.class)
  public ResponseEntity<ErrorResponse> handleFileProcessing(
      FileProcessingException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(ReviewAlreadyExistsException.class)
  public ResponseEntity<ErrorResponse> handleReviewAlreadyExists(
      ReviewAlreadyExistsException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(ReviewNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleReviewNotFound(
      ReviewNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(ReviewValidationException.class)
  public ResponseEntity<ErrorResponse> handleOpenTaskReviewValidation(
      ReviewValidationException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(AdminDisableException.class)
  public ResponseEntity<ErrorResponse> handleAdminDisable(
      AdminDisableException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(CandidateDisableException.class)
  public ResponseEntity<ErrorResponse> handleCandidateDisable(
      CandidateDisableException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(CandidateNameLockedException.class)
  public ResponseEntity<ErrorResponse> handleCandidateNameLocked(
      CandidateNameLockedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(CandidateSelectionResultException.class)
  public ResponseEntity<ErrorResponse> handleCandidateSelectionResult(
      CandidateSelectionResultException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(SettingNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleSettingNotFound(
      SettingNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(SettingsLockedException.class)
  public ResponseEntity<ErrorResponse> handleSettingsLocked(
      SettingsLockedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(SelectionAlreadyStartedException.class)
  public ResponseEntity<ErrorResponse> handleSelectionAlreadyStarted(
      SelectionAlreadyStartedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(SelectionNotStartedException.class)
  public ResponseEntity<ErrorResponse> handleSelectionNotStarted(
      SelectionNotStartedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(CandidateTaskAssignmentConflictException.class)
  public ResponseEntity<ErrorResponse> handleCandidateTaskAssignmentConflict(
      CandidateTaskAssignmentConflictException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(TestIsFinishedException.class)
  public ResponseEntity<ErrorResponse> handleTestIsFinished(
      TestIsFinishedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.FORBIDDEN.value(),
        HttpStatus.FORBIDDEN.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.FORBIDDEN)
        .body(response);
  }

  @ExceptionHandler(IllegalStateException.class)
  public ResponseEntity<ErrorResponse> handleIllegalState(
      IllegalStateException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(DeadlineExpiredException.class)
  public ResponseEntity<ErrorResponse> handleDeadlineExpired(
      DeadlineExpiredException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ErrorResponse> handleHttpMessageNotReadable(
      HttpMessageNotReadableException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        "Invalid request body",
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(MultipartException.class)
  public ResponseEntity<ErrorResponse> handleMultipart (
      MultipartException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(NoResourceFoundException.class)
  public ResponseEntity<ErrorResponse> handleNoResourceFound (
      NoResourceFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        "Not Found",
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(IllegalArgumentException.class)
  public ResponseEntity<ErrorResponse> handleIllegalArgument (
      IllegalArgumentException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(CandidateTaskAssignmentNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleCandidateTaskAssignmentNotFound(
      CandidateTaskAssignmentNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(TestAnswerOptionNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleTestAnswerOptionNotFound(
      TestAnswerOptionNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
  public ResponseEntity<ErrorResponse> handleHttpRequestMethodNotSupported(
      HttpRequestMethodNotSupportedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.METHOD_NOT_ALLOWED.value(),
        HttpStatus.METHOD_NOT_ALLOWED.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.METHOD_NOT_ALLOWED)
        .body(response);
  }

  @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
  public ResponseEntity<ErrorResponse> handleHttpMediaTypeNotSupported(
      HttpMediaTypeNotSupportedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.UNSUPPORTED_MEDIA_TYPE.value(),
        HttpStatus.UNSUPPORTED_MEDIA_TYPE.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
        .body(response);
  }

  @ExceptionHandler(AccessDeniedException.class)
  public ResponseEntity<ErrorResponse> handleAccessDenied(
      AccessDeniedException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.FORBIDDEN.value(),
        HttpStatus.FORBIDDEN.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.FORBIDDEN)
        .body(response);
  }

  @ExceptionHandler(UserAlreadyExistsException.class)
  public ResponseEntity<ErrorResponse> handleUserAlreadyExists(
      UserAlreadyExistsException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }

  @ExceptionHandler(InvalidAgeRangeException.class)
  public ResponseEntity<ErrorResponse> handleInvalidAgeRange(
      InvalidAgeRangeException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.BAD_REQUEST.value(),
        HttpStatus.BAD_REQUEST.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.BAD_REQUEST)
        .body(response);
  }

  @ExceptionHandler(Exception.class)
  public ResponseEntity<ErrorResponse> handleGeneral(
      Exception exception,
      HttpServletRequest request
  ) {
    log.error("Unexpected server error", exception);

    ErrorResponse response = ErrorResponse.of(
        HttpStatus.INTERNAL_SERVER_ERROR.value(),
        HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase(),
        "Internal server error",
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .body(response);
  }

  @ExceptionHandler(OpenTaskAnswerNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleOpenTaskAnswerNotFound(
      OpenTaskAnswerNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  /**
   * Проверить ответ нельзя, и повтор ничего не изменит. Отдельный код от 503 нужен клиенту:
   * здесь надо отправлять проверяющего оценивать вручную, а не предлагать кнопку повтора.
   */
  @ExceptionHandler(AiReviewNotPossibleException.class)
  public ResponseEntity<ErrorResponse> handleAiReviewNotPossible(
      AiReviewNotPossibleException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.UNPROCESSABLE_ENTITY.value(),
        HttpStatus.UNPROCESSABLE_ENTITY.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.UNPROCESSABLE_ENTITY)
        .body(response);
  }

  /** Площадки недоступны или исчерпали квоту — повторить имеет смысл. */
  @ExceptionHandler(AiReviewUnavailableException.class)
  public ResponseEntity<ErrorResponse> handleAiReviewUnavailable(
      AiReviewUnavailableException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.SERVICE_UNAVAILABLE.value(),
        HttpStatus.SERVICE_UNAVAILABLE.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.SERVICE_UNAVAILABLE)
        .body(response);
  }

  @ExceptionHandler(AiReviewNotFoundException.class)
  public ResponseEntity<ErrorResponse> handleAiReviewNotFound(
      AiReviewNotFoundException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.NOT_FOUND.value(),
        HttpStatus.NOT_FOUND.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.NOT_FOUND)
        .body(response);
  }

  /** Проверка ответа уже идёт: ждать осмысленно, результат появится через секунды. */
  @ExceptionHandler(AiReviewAlreadyRunningException.class)
  public ResponseEntity<ErrorResponse> handleAiReviewAlreadyRunning(
      AiReviewAlreadyRunningException exception,
      HttpServletRequest request
  ) {
    ErrorResponse response = ErrorResponse.of(
        HttpStatus.CONFLICT.value(),
        HttpStatus.CONFLICT.getReasonPhrase(),
        exception.getMessage(),
        request.getRequestURI()
    );

    return ResponseEntity
        .status(HttpStatus.CONFLICT)
        .body(response);
  }
}
