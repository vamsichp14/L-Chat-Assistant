package com.kpit.limas.server.elasticsearch;

import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletResponseWrapper;
import java.io.IOException;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;

/**
 * The Class ResponseWrapper.
 */
public class ResponseWrapper extends HttpServletResponseWrapper {

    /** The output stream. */
    private ServletOutputStream outputStream;
    
    /** The writer. */
    private PrintWriter writer;
    
    /** The copier. */
    private FilterServletOutputStream copier;

    /**
     * Instantiates a new response wrapper.
     *
     * @param response the response
     */
    public ResponseWrapper(HttpServletResponse response) {
        super(response);
    }

    /**
     * Gets the output stream.
     *
     * @return the output stream
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public ServletOutputStream getOutputStream() throws IOException {
        if (writer != null) {
            var exception = "getOutputStream() has already been called on this response.";
            throw new IllegalStateException("Exception in:" + exception);
        }

        if (outputStream == null) {
            outputStream = getResponse().getOutputStream();
            copier = new FilterServletOutputStream(outputStream);
        }

        return copier;
    }

    /**
     * Gets the writer.
     *
     * @return the writer
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public PrintWriter getWriter() throws IOException {
        if (outputStream != null) {
            var exception = "getOutputStream() has already been called on this response.";
            throw new IllegalStateException("Exception in:" + exception);
        }

        if (writer == null) {
            copier = new FilterServletOutputStream(getResponse().getOutputStream());
            writer = new PrintWriter(new OutputStreamWriter(copier, getResponse().getCharacterEncoding()), true);
        }

        return writer;
    }

    /**
     * Flush buffer.
     *
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public void flushBuffer() throws IOException {
        if (writer != null) {
            writer.flush();
        } else if (outputStream != null) {
            copier.flush();
        }
    }

    /**
     * Gets the copy.
     *
     * @return the copy
     */
    public byte[] getCopy() {
        if (copier != null) {
            return copier.getCopy();
        } else {
            return new byte[0];
        }
    }

}
