package ru.hh.school.analyst.storage.util;

import java.util.Map;
import java.util.regex.Pattern;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public final class FilenameSanitizer {

    private static final int MAX_BASE_NAME_LENGTH = 20;
    private static final Pattern EXTENSION_PATTERN = Pattern.compile("\\.[a-zA-Z0-9]{1,10}$");
    private static final Pattern INVALID_CHARS_PATTERN = Pattern.compile("[^a-zA-Z0-9.]+");
    private static final Pattern CYRILLIC_PATTERN = Pattern.compile("[а-яёА-ЯЁ]");
    private static final Map<Character, String> CYRILLIC_TO_LATIN = buildTransliterationMap();

    private FilenameSanitizer() {
    }

    public static String sanitize(String originalFilename) {
        String name = originalFilename == null ? "" : originalFilename;

        String extension = "";
        var matcher = EXTENSION_PATTERN.matcher(name);
        if (matcher.find()) {
            extension = matcher.group();
            name = name.substring(0, matcher.start());
        }

        name = transliterate(name);
        name = INVALID_CHARS_PATTERN.matcher(name).replaceAll("_");
        name = name.replaceAll("^_+|_+$", "");

        if (name.length() > MAX_BASE_NAME_LENGTH) {
            name = name.substring(0, MAX_BASE_NAME_LENGTH).replaceAll("_+$", "");
        }

        if (name.isEmpty()) {
            name = "file";
        }

        return name + extension;
    }

    private static String transliterate(String text) {
        return CYRILLIC_PATTERN.matcher(text)
                .replaceAll(match -> CYRILLIC_TO_LATIN.get(match.group().charAt(0)));
    }

    private static Map<Character, String> buildTransliterationMap() {
        String cyrillic = "абвгдежзийклмнопрстуфхцчшщъыьэюя";
        String[] latin = {
                "a", "b", "v", "g", "d", "e", "zh", "z", "i", "y", "k", "l", "m", "n", "o", "p", "r", "s", "t", "u",
                "f", "h", "ts", "ch", "sh", "sch", "", "y", "", "e", "yu", "ya"
        };

        Map<Character, String> map = IntStream.range(0, cyrillic.length())
                .boxed()
                .flatMap(i -> {
                    char lower = cyrillic.charAt(i);
                    return Stream.of(
                            Map.entry(lower, latin[i]),
                            Map.entry(Character.toUpperCase(lower), capitalize(latin[i]))
                    );
                })
                .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));

        map.put('ё', "e");
        map.put('Ё', "E");
        return Map.copyOf(map);
    }

    private static String capitalize(String value) {
        if (value.isEmpty()) {
            return value;
        }
        return Character.toUpperCase(value.charAt(0)) + value.substring(1);
    }
}
