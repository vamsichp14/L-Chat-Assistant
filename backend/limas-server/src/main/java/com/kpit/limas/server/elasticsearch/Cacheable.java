package com.kpit.limas.server.elasticsearch;

import java.util.Map;

/**
 * The Interface Cacheable.
 */
public interface Cacheable {

    /**
     * Gets the identifier.
     *
     * @return the identifier
     */
    public String getIdentifier();

    /**
     * Gets the object.
     *
     * @return the object
     */
    public Map<String, Object> getObject();
}
