package com.kpit.limas.server.elasticsearch;

import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.WriteListener;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.OutputStream;

/**
 * The Class FilterServletOutputStream.
 */
public class FilterServletOutputStream extends ServletOutputStream {
    
    /** The output stream. */
    private OutputStream outputStream;
    
    /** The copy. */
    private ByteArrayOutputStream copy;

    /**
     * Instantiates a new filter servlet output stream.
     *
     * @param outputStream the output stream
     */
    public FilterServletOutputStream(OutputStream outputStream) {
        this.outputStream = outputStream;
        this.copy = new ByteArrayOutputStream(1024);
    }

    /**
     * Write.
     *
     * @param b the b
     * @throws IOException Signals that an I/O exception has occurred.
     */
    @Override
    public void write(int b) throws IOException {
        outputStream.write(b);
        copy.write(b);
    }

    /**
     * Gets the copy.
     *
     * @return the copy
     */
    public byte[] getCopy() {
        return copy.toByteArray();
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
     * Sets the write listener.
     *
     * @param listener the new write listener
     */
    @Override
    public void setWriteListener(WriteListener listener) {
         // this method will implement after execution
    }
}
