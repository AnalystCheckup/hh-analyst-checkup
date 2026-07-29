package ru.hh.school.analyst.candidate.util;

import java.security.SecureRandom;

public final class PasswordGenerator {

  private static final String CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  private static final int LENGTH = 16;
  private static final SecureRandom SECURE_RANDOM = new SecureRandom();

  private PasswordGenerator() {
  }

  public static String generate() {
    StringBuilder password = new StringBuilder(LENGTH);
    for (int i = 0; i < LENGTH; i++) {
      password.append(CHARS.charAt(SECURE_RANDOM.nextInt(CHARS.length())));
    }
    return password.toString();
  }
}
