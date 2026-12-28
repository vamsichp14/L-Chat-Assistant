package com.kpit.limas.server.elasticsearch;

import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import org.apache.commons.io.IOUtils;

/**
 * The Class MultiReadHttpServletRequest.
 */
public class MultiReadHttpServletRequest extends HttpServletRequestWrapper {

    /** The cached bytes. */
    private  ByteArrayOutputStream cachedBytes;

    /**
     * Instantiates a new multi read http servlet request.
     *
     * @param request the request
     */
    public MultiReadHttpServletRequest(HttpServletRequest request) {
        super(request);
    }

    /**
     * Gets the input stream.
     *
     * @return the input stream
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public ServletInputStream getInputStream() throws IOException {
        if (cachedBytes == null) {
            cacheInputStream();
        }
        return new CachedServletInputStream();
    }

    /**
     * Gets the reader.
     *
     * @return the reader
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public BufferedReader getReader() throws IOException {
        return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
    }

    /**
     * Cache input stream.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     */
    private void cacheInputStream() throws IOException {
        cachedBytes = new ByteArrayOutputStream();
        IOUtils.copy(super.getInputStream(), cachedBytes);
    }

    /**
     * The Class CachedServletInputStream.
     */
    public  class CachedServletInputStream extends ServletInputStream {
        
        /** The input. */
        private ByteArrayInputStream input;

        /**
         * Instantiates a new cached servlet input stream.
         */
        public CachedServletInputStream() {
            input = new ByteArrayInputStream(cachedBytes.toByteArray());
        }

        /**
         * Read.
         *
         * @return the int
         * @throws IOException Signals that an I/O exception has occurred.
         */
        @Override
        public int read() throws IOException {
            return input.read();
        }

        /**
         * Checks if is finished.
         *
         * @return true, if is finished
         */
        @Override
        public boolean isFinished() {
            return false;
        }

        /**
         * Checks if is ready.
         *
         * @return true, if is ready
         */
        @Override
        public boolean isReady() {
            return false;
        }

        /**
         * Sets the read listener.
         *
         * @param arg0 the new read listener
         */
        @Override
        public void setReadListener(ReadListener arg0) {
             // default implementation ignored
        }
    }

}
