package com.kpit.limas.server.elasticsearch;

import java.util.Map;

/**
 * The Class CachedObject.
 */
public class CachedObject implements Cacheable {

    /** The identifier. */
    private String identifier;

    /** The cached value. */
    Map<String, Object> cachedValue;

    /**
     * Instantiates a new cached object.
     *
     * @param obj the obj
     * @param id the id
     */
    public CachedObject(Map<String, Object> obj, String id) {
        this.cachedValue = obj;
        this.identifier = id;
    }

    /**
     * Gets the identifier.
     *
     * @return the identifier
     */
    @Override
    public String getIdentifier() {
        return identifier;
    }

    /**
     * Gets the object.
     *
     * @return the object
     */
    public Map<String, Object> getObject() {
        return cachedValue;
    }

}
