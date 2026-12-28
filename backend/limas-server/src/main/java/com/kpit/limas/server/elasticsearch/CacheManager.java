package com.kpit.limas.server.elasticsearch;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * The Class CacheManager.
 */
@Component
public class CacheManager {

    /** The slf 4 j logger. */
    private static final Logger SLF4LOGGER  = LoggerFactory.getLogger(CacheManager.class);

    /** The cache hash map. */
    private static Map<String, Map<String, Object>> cacheHashMap = new ConcurrentHashMap<>();

    /** The Constant MAX_ID_LIMIT. */
    private static final int MAX_ID_LIMIT = 200;

    /**
     * Instantiates a new cache manager.
     */
    public CacheManager() {
     // initializing the component for default level
    }

    /**
     * Put cache.
     *
     * @param object the object
     */
    public void putCache(Cacheable object) {
        if (cacheHashMap.size() >= MAX_ID_LIMIT) {
            SLF4LOGGER
            .error("Maximum Cache limit reached: No More Objects can be inserted in cache");
        } else {
            cacheHashMap.put(object.getIdentifier(), object.getObject());
        }
    }

    /**
     * Gets the cache.
     *
     * @param identifier the identifier
     * @return the cache
     */
    @SuppressWarnings("unchecked")
    public Cacheable getCache(Object identifier) {
        return (Cacheable) cacheHashMap.get(identifier);
    }

    /**
     * Removes the cache.
     *
     * @param key the key
     */
    public void removeCache(Object key) {
        cacheHashMap.remove(key);
    }

    /**
     * Gets the entire cache map.
     *
     * @return the entire cache map
     */
    public Map<String, Map<String, Object>> getEntireCacheMap() {
        return cacheHashMap;
    }

}
