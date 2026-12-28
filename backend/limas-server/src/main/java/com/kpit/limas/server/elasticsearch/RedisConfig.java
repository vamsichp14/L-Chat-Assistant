package com.kpit.limas.server.elasticsearch;

import java.io.IOException;
import java.util.Properties;
import org.redisson.Redisson;
import org.redisson.api.RedissonClient;
import org.redisson.config.Config;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

/**
 * The Class RedisConfig.
 */
@Component
public class RedisConfig {

    /** The slf 4 j logger. */
    private static final Logger slf4jLogger = LoggerFactory.getLogger(RedisConfig.class);

    /** The elastic search interceptor. */
    @Autowired
    private ElasticSearchInterceptor elasticSearchInterceptor;


    /**
     * Gets the redis config.
     *
     * @return the redis config
     */
    public RedissonClient getRedisConfig() {
        Properties props;
        try {
            props = elasticSearchInterceptor.getElasticSearchProperties();
            final String redisHost = props.getProperty("analytics.elasticsearch.redis.host");
            final String redisPort = props.getProperty("analytics.elasticsearch.redis.port");
            final var config = new Config();
            config.useSingleServer().setAddress(redisHost + ":" + redisPort);
            return Redisson.create(config);
        } catch (final IOException e) {
            slf4jLogger.error("ELASTIC SEARCH : Error while connecting to Redis Server", e);
            return null;
        }

    }

}
