package com.kpit.limas.server.security;

import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;


/**
 * The Class CachedBodyHttpServletRequest.
 */
public class CachedBodyHttpServletRequest extends HttpServletRequestWrapper {

    /** The cached body. */
    private final byte[] cachedBody;

    /**
     * Instantiates a new cached body http servlet request.
     *
     * @param request the request
     * @param cachedBody the cached body
     */
    public CachedBodyHttpServletRequest(HttpServletRequest request, byte[] cachedBody) {
        super(request);
        this.cachedBody = cachedBody != null ? cachedBody : new byte[0];
    }

    /**
     * Gets the input stream.
     *
     * @return the input stream
     */
    @Override
    public ServletInputStream getInputStream() {
        final var bais = new ByteArrayInputStream(cachedBody);

        return new ServletInputStream() {
            @Override
            public int read() {
                return bais.read();
            }

            @Override
            public boolean isFinished() {
                return bais.available() == 0;
            }

            @Override
            public boolean isReady() {
                return true;
            }

            @Override
            public void setReadListener(ReadListener readListener) {
                // not needed for this simple implementation
            }
        };
    }

    /**
     * Gets the reader.
     *
     * @return the reader
     */
    @Override
    public BufferedReader getReader() {
        return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
    }

    /**
     * Gets the cached body.
     *
     * @return the cached body
     */
    public byte[] getCachedBody() {
        return cachedBody.clone();
    }
}
