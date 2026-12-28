package com.kpit.limas.dto;

import org.springframework.http.HttpMethod;

/**
 * The Class FormRequestDto.
 *
 * @param <T> the generic type
 */
public class FormRequestDto<T> {

    /** The url. */
    private String url;

    /** The type. */
    private Class<T> type; 
    
    /** The feature id. */
    private String featureId;

    /** The feature version. */
    private String featureVersion;

    /** The new feature version. */
    private String newFeatureVersion;

    /** The is delta. */
    private boolean isDelta;

    /** The http method. */
    private HttpMethod httpMethod;

    /**
     * Gets the url.
     *
     * @return the url
     */
    public String getUrl() {
        return url;
    }

    /**
     * Sets the url.
     *
     * @param url the new url
     */
    public void setUrl(String url) {
        this.url = url;
    }

    /**
     * Gets the type.
     *
     * @return the type
     */
    public Class<T> getType() {
        return type;
    }

    /**
     * Sets the type.
     *
     * @param type the new type
     */
    public void setType(Class<T> type) {
        this.type = type;
    }

    /**
     * Gets the feature id.
     *
     * @return the feature id
     */
    public String getFeatureId() {
        return featureId;
    }

    /**
     * Sets the feature id.
     *
     * @param featureId the new feature id
     */
    public void setFeatureId(String featureId) {
        this.featureId = featureId;
    }

    /**
     * Gets the feature version.
     *
     * @return the feature version
     */
    public String getFeatureVersion() {
        return featureVersion;
    }

    /**
     * Sets the feature version.
     *
     * @param featureVersion the new feature version
     */
    public void setFeatureVersion(String featureVersion) {
        this.featureVersion = featureVersion;
    }

    /**
     * Gets the new feature version.
     *
     * @return the new feature version
     */
    public String getNewFeatureVersion() {
        return newFeatureVersion;
    }

    /**
     * Sets the new feature version.
     *
     * @param newFeatureVersion the new new feature version
     */
    public void setNewFeatureVersion(String newFeatureVersion) {
        this.newFeatureVersion = newFeatureVersion;
    }

    /**
     * Checks if is delta.
     *
     * @return true, if is delta
     */
    public boolean isDelta() {
        return isDelta;
    }

    /**
     * Sets the delta.
     *
     * @param isDelta the new delta
     */
    public void setDelta(boolean isDelta) {
        this.isDelta = isDelta;
    }

    /**
     * Gets the http method.
     *
     * @return the http method
     */
    public HttpMethod getHttpMethod() {
        return httpMethod;
    }

    /**
     * Sets the http method.
     *
     * @param httpMethod the new http method
     */
    public void setHttpMethod(HttpMethod httpMethod) {
        this.httpMethod = httpMethod;
    }

    /**
     * Instantiates a new form request dto.
     *
     * @param url the url
     * @param type the type
     * @param featureId the feature id
     * @param featureVersion the feature version
     * @param newFeatureVersion the new feature version
     * @param isDelta the is delta
     * @param httpMethod the http method
     */
    public FormRequestDto(String url, Class<T> type, String featureId, String featureVersion, String newFeatureVersion,
            boolean isDelta, HttpMethod httpMethod) {
        super();
        this.url = url;
        this.type = type;
        this.featureId = featureId;
        this.featureVersion = featureVersion;
        this.newFeatureVersion = newFeatureVersion;
        this.isDelta = isDelta;
        this.httpMethod = httpMethod;
    }

    /**
     * Instantiates a new form request dto.
     */
    public FormRequestDto() {
        super();
    }
}
