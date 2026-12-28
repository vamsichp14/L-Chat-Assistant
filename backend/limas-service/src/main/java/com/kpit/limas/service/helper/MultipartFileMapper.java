package com.kpit.limas.service.helper;

import com.kpit.limas.service.dto.MultipartFileDto;
import java.io.IOException;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Class MultipartFileMapper.
 */
public class MultipartFileMapper {
    
    /**
     * Convert.
     *
     * @param multipartFile the multipart file
     * @return the multipart file dto
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public MultipartFileDto convert(MultipartFile multipartFile) throws IOException {
        final var multipartFileDto = new MultipartFileDto();
        multipartFileDto.setContentType(multipartFile.getContentType());
        multipartFileDto.setEmpty(multipartFile.isEmpty());
        multipartFileDto.setInputStream(multipartFile.getInputStream());
        multipartFileDto.setOriginalFilename(multipartFile.getOriginalFilename());
        multipartFileDto.setSize(multipartFile.getSize());
        return multipartFileDto;
    }
}
