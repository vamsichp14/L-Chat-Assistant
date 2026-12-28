package com.kpit.limas.service.helper;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import com.fasterxml.jackson.databind.SerializationFeature;

/**
 * Provides a pre-configured {@link ObjectWriter} for serializing
 * license payloads in the legacy JSON format used by older clients.
 */
public final class LegacyLicenseJson {

    private static final ObjectWriter WRITER;

    static {
        ObjectMapper mapper = new ObjectMapper();
        mapper.configure(SerializationFeature.FAIL_ON_EMPTY_BEANS, false);
        WRITER = mapper.writer();
    }

    private LegacyLicenseJson() {
        // utility class
    }

    public static ObjectWriter writer() {
        return WRITER;
    }
}
