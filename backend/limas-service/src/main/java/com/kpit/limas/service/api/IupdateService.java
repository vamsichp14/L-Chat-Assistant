package com.kpit.limas.service.api;

import com.kpit.limas.dao.entity.SystemUser;
import com.kpit.limas.dao.entity.UpdateReport;
import com.kpit.limas.dao.entity.User;
import com.kpit.limas.dto.DeltaUpdateDto;
import com.kpit.limas.dto.FormRequestDto;
import com.kpit.limas.dto.UpdateDto;
import com.kpit.limas.service.api.impl.UpdateServiceImpl.UpdateStatus.Status;
import com.kpit.limas.service.exception.LimasException;
import java.io.IOException;
import org.springframework.web.multipart.MultipartFile;

/**
 * The Interface IUpdateService.
 */
public interface IupdateService extends IgenericService<UpdateReport, Long> {

    /**
     * Gets the updates.
     *
     * @param dto the dto
     * @return the updates
     * @throws LimasException the limas exception
     */
    public String getUpdates(final UpdateDto dto) throws LimasException;

    /**
     * Form request.
     *
     * @param <T>            the generic type
     * @param formRequestDto for DTO
     * @return the object
     */
    public <T> Object formRequest(final FormRequestDto<T> formRequestDto);

    /**
     * Upload updates.
     *
     * @param updateDtoJson the update dto json
     * @param file          the file
     * @return the string
     * @throws LimasException the limas exception
     */
    public String uploadUpdates(final String updateDtoJson, final MultipartFile file) throws LimasException;

    /**
     * Check if valid request.
     *
     * @param user the user
     * @param dto  the dto
     * @return true, if successful
     */
    public boolean checkIfValidRequest(final User user, final UpdateDto dto);

    /**
     * Creates the update report.
     *
     * @param user           the user
     * @param dto            the dto
     * @param status         the status
     * @param type           the type
     * @param causeOfFailure the cause of failure
     * @param systemUser     the system user
     * @param remarks        the remarks
     * @return the update report
     */
    public UpdateReport createUpdateReport(final User user, final UpdateDto dto, final Status status, final String type,
            final String causeOfFailure, final SystemUser systemUser, final String remarks);

    /**
     * Checks if is valid file name.
     *
     * @param fileName the file name
     * @return true, if is valid file name
     */
    public boolean isValidFileName(final String fileName);

    /**
     * Extract feature and upload file.
     *
     * @param multipartFile the multipart file
     * @return the string
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public String extractFeatureAndUploadFile(final MultipartFile multipartFile) throws IOException;

    /**
     * Delete update.
     *
     * @param featureId      the feature id
     * @param featureVersion the feature version
     * @param loggedInUser   the logged in user
     * @return the string
     */
    public String deleteUpdate(final String featureId, final String featureVersion, final String loggedInUser);

    /**
     * Gets the delta updates.
     *
     * @param dto the dto
     * @return the delta updates
     * @throws LimasException the limas exception
     */
    public String getDeltaUpdates(final DeltaUpdateDto dto) throws LimasException;

    /**
     * Find feature and upload updates.
     *
     * @param updateDtoJson the update dto json
     * @param file          the file
     * @return the string
     * @throws LimasException the limas exception
     */
    public String findFeatureAndUploadUpdates(final String updateDtoJson, final MultipartFile file)
            throws LimasException;

}
