package com.kpit.limas.service.dto;

import java.io.InputStream;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * The Class MultipartFileDto.
 */
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MultipartFileDto {
    
    /** The input stream. */
    private InputStream inputStream;
    
    /** The original filename. */
    private String originalFilename;
    
    /** The content type. */
    private String contentType;
    
    /** The is empty. */
    private boolean isEmpty;
    
    /** The size. */
    private long size;
}
