package com.kpit.limas.service.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * The Class LimasExceptionProcessor.
 */
@ControllerAdvice
public class LimasExceptionProcessor extends ResponseEntityExceptionHandler {
    
    /** The message source. */
    @Autowired
    private MessageSource messageSource;

    /**
     * Handle method argument not valid.
     *
     * @param ex      the ex
     * @param headers the headers
     * @param status  the status
     * @param request the request
     * @return the response entity
     */
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex, MultiValueMap<String, String> headers,
        HttpStatus status, WebRequest request) {
        final String errorMessage = ex.getLocalizedMessage();
        String errorUrl = null;
        if (request instanceof ServletWebRequest) {
            ServletWebRequest servletWebRequest = (ServletWebRequest) request;
            HttpServletRequest httpRequest = servletWebRequest.getRequest();
            errorUrl = httpRequest.getRequestURL().toString();
        }
        return new ResponseEntity<>(new ErrorInfo(errorUrl, errorMessage), HttpStatus.BAD_REQUEST);
    }

    /**
     * Handle exception.
     *
     * @param req the req
     * @param ex  the ex
     * @return the response entity
     */
    @ExceptionHandler(value = { Exception.class })
    @ResponseStatus(value = HttpStatus.INTERNAL_SERVER_ERROR)
    @ResponseBody
    public ResponseEntity<ErrorInfo> handleException(HttpServletRequest req, Exception ex) {
        final var locale = LocaleContextHolder.getLocale();
        final String errorMessage = messageSource.getMessage(ex.getMessage(), null, locale);
        final var errorUrl = req.getRequestURL().toString();
        return new ResponseEntity<>(new ErrorInfo(errorUrl, errorMessage), HttpStatus.INTERNAL_SERVER_ERROR);
    }

}
