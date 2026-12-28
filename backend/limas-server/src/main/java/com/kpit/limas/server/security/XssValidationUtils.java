package com.kpit.limas.server.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Pattern;
import org.apache.commons.text.StringEscapeUtils;
import org.jsoup.Jsoup;
import org.jsoup.safety.Safelist;

/**
 * The Class XssValidationUtils.
 */
@SuppressWarnings("java:java:S5869")
public class XssValidationUtils {

    /** The Constant pattern. */
    public static final Pattern pattern = Pattern.compile("^[\\p{L}0-9!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.\\/?\\s–]*$", Pattern.CASE_INSENSITIVE);

    /**
     * Instantiates a new xss validation utils.
     */
    private XssValidationUtils() {
        // Utility class. Cannot be instantiated.
    }

    /**
     * Checks if is json safe.
     *
     * @param jsonBody the json body
     * @return true, if is json safe
     */
    public static boolean isJsonSafe(String jsonBody) {
        var mapper = new ObjectMapper();
        var root = tryParse(mapper, jsonBody);
        if (root == null) {
            root = asJsonStringNode(jsonBody, mapper);
        }
        return root != null && validateNode(root);
    }

    /**
     * As json string node.
     *
     * @param jsonBody the json body
     * @param mapper the mapper
     * @return the json node
     */
    private static JsonNode asJsonStringNode(String jsonBody, ObjectMapper mapper) {
        JsonNode root;
        var quoted = "\"" + jsonBody.replace("\\", "\\\\") // Escape backslashes
                .replace("\"", "\\\"") // Escape quotes
                + "\"";
        root = tryParse(mapper, quoted);
        return root;
    }

    /**
     * Try parse.
     *
     * @param mapper the mapper
     * @param input the input
     * @return the json node
     */
    private static JsonNode tryParse(ObjectMapper mapper, String input) {
        try {
            return mapper.readTree(input);
        } catch (IOException e) {
            return null;
        }
    }

    /**
     * Validate node.
     *
     * @param node the node
     * @return true, if successful
     */
    private static boolean validateNode(JsonNode node) {
        if (node.isObject()) {
            for (JsonNode child : node) {
                if (!validateNode(child)) {
                    return false;
                }
            }
        } else if (node.isArray()) {
            for (JsonNode item : node) {
                if (!validateNode(item)) {
                    return false;
                }
            }
        } else if (node.isTextual()) {
            var original = node.asText();
            var sanitized = Jsoup.clean(original, Safelist.relaxed());
            var unescapedSanitized = StringEscapeUtils.unescapeHtml4(sanitized);
            if (!original.replaceAll("\\s+", "").equals(unescapedSanitized.replaceAll("\\s+", ""))) {
                return false;
            }
        }
        return true;
    }

    /**
     * Checks if is URL valid.
     *
     * @param uri the uri
     * @return true, if is URL valid
     */
    public static boolean isUrlValid(String uri) {

        var notValid = new AtomicBoolean(false);
        var parameters = uri.split("/");

        Arrays.stream(parameters).filter(parameter -> !parameter.isEmpty()).forEach(parameter -> {
            String value = String.valueOf(parameter);

            var matcher = pattern.matcher(value);
            if (!matcher.matches()) {
                notValid.set(true);
            }
        });

        return !notValid.get();
    }

}