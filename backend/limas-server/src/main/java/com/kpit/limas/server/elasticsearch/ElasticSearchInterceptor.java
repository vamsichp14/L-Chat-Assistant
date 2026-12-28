package com.kpit.limas.server.elasticsearch;

import com.fasterxml.jackson.core.JsonParseException;
import com.fasterxml.jackson.databind.JsonMappingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kpit.limas.service.LimasUtils;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.Enumeration;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.UUID;
import org.apache.commons.io.IOUtils;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

/**
 * The Class ElasticSearchInterceptor.
 */
@Component
public class ElasticSearchInterceptor {

    /** The logger. */
    private static final Logger LOGGER = LoggerFactory.getLogger(ElasticSearchInterceptor.class);

    /** The Constant REQUEST_ESUUID. */
    private static final String REQUEST_ESUUID = "request_esuuid";

    /** The elastic searh cache map key id. */
    private static int elasticSearhCacheMapKeyId = 0;

    /** The Constant MAX_ID_LIMIT. */
    private static final int MAX_ID_LIMIT = 500;

    /** The cache manager. */
    @Autowired
    private CacheManager cacheManager;

    /** The limas utils. */
    @Autowired
    private LimasUtils limasUtils;

    /**
     * Gets the elastic search properties.
     *
     * @return the elastic search properties
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public Properties getElasticSearchProperties() throws IOException {
        return limasUtils.getProperties("application.properties");
    }

    /**
     * Creates the http request elastic search object.
     *
     * @param request the request
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public void createHttpRequestElasticSearchObject(MultiReadHttpServletRequest request) throws IOException {
        final Map<String, Object> requestJson = new HashMap<>();
        final Enumeration<String> parameterNames = request.getHeaderNames();
        final Map<String, Object> requestHeaders = new HashMap<>();
        while (parameterNames.hasMoreElements()) {
            final String paramName = parameterNames.nextElement();
            final Object paramValues = request.getHeader(paramName);
            requestHeaders.put(paramName, paramValues);
        }
        requestJson.put("request_headers", requestHeaders);

        requestJson.put("user", request.getRemoteUser());
        requestJson.put("http_method", request.getMethod());
        requestJson.put("@timestamp", new Date());

        final String uuid = UUID.randomUUID().toString().replace("-", "");
        request.setAttribute(REQUEST_ESUUID, uuid);
        requestJson.put(REQUEST_ESUUID, uuid);

        final String requestedUri = request.getRequestURI();
        requestJson.put("requested_uri", requestedUri);

        var requestBody = IOUtils.toString(request.getInputStream(), StandardCharsets.UTF_8);
        if (StringUtils.hasLength(requestBody)) {
            requestBody = "{}";
        }

        final String[] data = requestedUri.split("/");
        final String elasticSearchTypeName = "http_request_" + data[1] + "_" + data[2] + "_" + data[3];

        final var objectMapper = new ObjectMapper();
        try {
            if (requestBody.startsWith("[")) {
                final List<Map<String, Object>> requestBodyObject = objectMapper.readValue(requestBody, List.class);
                final var jsarray = new JSONArray(requestBodyObject);
                final List<Object> mappedJsonList = jsonArrayToJsonObject(jsarray);
                requestJson.put("input_" + elasticSearchTypeName, mappedJsonList);
            } else {
                final Map<String, Object> requestBodyObject = objectMapper.readValue(requestBody, Map.class);
                final var jsobject = new JSONObject(requestBodyObject);
                final Map<String, Object> mappedJson = jsonToMap(jsobject);
                requestJson.put("input_" + elasticSearchTypeName, mappedJson);
            }
        } catch (final JSONException e) {
            LOGGER.error("Exception while creatign request object", e);
        }

        requestJson.put("type", "limas");
        requestJson.put("elasticSearchTypeName", elasticSearchTypeName);

        if (elasticSearhCacheMapKeyId >= MAX_ID_LIMIT) {
            setElasticSearhCacheMapKeyId(0);
        } else {
            increamentElasticSearhCacheMapKeyId();
        }
        final var cachedObject = new CachedObject(requestJson,
            elasticSearchTypeName + ":" + elasticSearhCacheMapKeyId);
        cacheManager.putCache(cachedObject);
    }

    /**
     * Creates the http response elastic search object.
     *
     * @param response the response
     * @param request the request
     * @throws JsonParseException the json parse exception
     * @throws JsonMappingException the json mapping exception
     * @throws IOException Signals that an I/O exception has occurred.
     */
    public  void createHttpResponseElasticSearchObject(ResponseWrapper response, MultiReadHttpServletRequest request)
            throws IOException {
        final Map<String, Object> responseJson = new HashMap<>();
        final Collection<String> parameterNames = response.getHeaderNames();
        final Map<String, Object> responseHeaders = new HashMap<>();
        parameterNames.stream().forEach(paramName -> responseHeaders.put(paramName, response.getHeader(paramName)));
        responseJson.put("response_headers", responseHeaders);

        responseJson.put("http_status_code", response.getStatus());
        responseJson.put("@timestamp", new Date());
        responseJson.put("user", request.getRemoteUser());
        responseJson.put(REQUEST_ESUUID, request.getAttribute(REQUEST_ESUUID));

        var responseBody = new String(response.getCopy(), response.getCharacterEncoding());
        if (StringUtils.hasLength(responseBody)) {
            responseBody = "{}";
        }

        responseJson.put("http_method", request.getMethod());
        final String requestedUri = request.getRequestURI();
        responseJson.put("requested_uri", requestedUri);
        final String[] data = requestedUri.split("/");
        final String elasticSearchTypeName = "http_response_" + data[1] + "_" + data[2] + "_" + data[3];

        final var objectMapper = new ObjectMapper();
        try {
            if (responseBody.startsWith("[")) {
                final List<Map<String, Object>> responseBodyObject = objectMapper.readValue(responseBody,
                        List.class);
                final var jsarray = new JSONArray(responseBodyObject);
                final List<Object> mappedJsonList = jsonArrayToJsonObject(jsarray);
                responseJson.put("output_" + elasticSearchTypeName, mappedJsonList);
            } else {
                final Map<String, Object> responseBodyObject = objectMapper.readValue(responseBody, Map.class);
                final var jsobject = new JSONObject(responseBodyObject);
                final Map<String, Object> mappedJson = jsonToMap(jsobject);
                responseJson.put("output_" + elasticSearchTypeName, mappedJson);
            }
        } catch (final JSONException e) {
            LOGGER.error("Exception while creating response object", e);
        }

        responseJson.put("type", "limas");
        responseJson.put("elasticSearchTypeName", elasticSearchTypeName);

        if (elasticSearhCacheMapKeyId >= MAX_ID_LIMIT) {
            setElasticSearhCacheMapKeyId(0);
        } else {
            increamentElasticSearhCacheMapKeyId();
        }
        final var cachedObject = new CachedObject(responseJson,
            elasticSearchTypeName + ":" + elasticSearhCacheMapKeyId);
        cacheManager.putCache(cachedObject);

    }

    /**
     * Json to map.
     *
     * @param json the json
     * @return the map
     * @throws JSONException the JSON exception
     */
    public Map<String, Object> jsonToMap(JSONObject json) throws JSONException {
        Map<String, Object> retMap = new HashMap<>();
        if (json.length() >= 0) {
            retMap = toMap(json);
        }
        return retMap;
    }

    /**
     * To map.
     *
     * @param object the object
     * @return the map
     * @throws JSONException the JSON exception
     */
    public Map<String, Object> toMap(JSONObject object) throws JSONException {
        final Map<String, Object> map = new HashMap<>();
        final Iterator<String> keysItr = object.keys();
        while (keysItr.hasNext()) {
            String key = keysItr.next();
            var value = object.get(key);

            if (value instanceof JSONArray) {
                value = toList((JSONArray) value, key);
            } else if (value instanceof JSONObject) {
                value = toMap((JSONObject) value);
            } else if ((value instanceof String) && isUuid((String) value) && !"@id".equals(key)) {
                key = key + "_idref";
            }
            if (value == null) {
                value = "";
            }
            map.put(key, value);
        }
        return map;
    }

    /**
     * To list.
     *
     * @param array the array
     * @param key the key
     * @return the list
     * @throws JSONException the JSON exception
     */
    public List<Object> toList(JSONArray array, String key) throws JSONException {
        final List<Object> list = new ArrayList<>(array.length());

        for (var i = 0; i < array.length(); i++) {
            Object value = array.get(i);
            if (value instanceof JSONArray) {
                value = toList((JSONArray) value, key);
            } else if (value instanceof JSONObject) {
                value = toMap((JSONObject) value);
            }
            final var tempVar = value.toString();
            if (!tempVar.startsWith("{") && (value instanceof String) && isUuid((String) value)) {
                final Map<String, Object> parsingMap = new HashMap<>();
                parsingMap.put(key + "_idref", value);
                value = parsingMap;
            }

            list.add(value);
        }
        return list;
    }

    /**
     * Json array to json object.
     *
     * @param array the array
     * @return the list
     * @throws JSONException the JSON exception
     */
    public List<Object> jsonArrayToJsonObject(JSONArray array) throws JSONException {
        final List<Object> jsonArrayList = new ArrayList<>(array.length());

        for (var i = 0; i < array.length(); i++) {
            Object value = array.get(i);
            if (value instanceof JSONArray) {
                value = jsonArrayToJsonObject((JSONArray) value);
            } else if (value instanceof JSONObject) {
                value = jsonToMap((JSONObject) value);
            }
            final var tempVar = value.toString();
            if (!tempVar.startsWith("{") && (value instanceof String) && isUuid((String) value)) {
                final Map<String, Object> parsingMap = new HashMap<>();
                parsingMap.put("idref_" + i, value);
                value = parsingMap;
            }
            jsonArrayList.add(value);
        }
        return jsonArrayList;
    }

    /**
     * Checks if is uuid.
     *
     * @param string the string
     * @return true, if is uuid
     */
    public boolean isUuid(String string) {
        try {
            UUID.fromString(string);
            return true;
        } catch (final IllegalArgumentException ex) {
            LOGGER.error("Exception while creating UUID string", ex);
            return false;
        }
    }

    /**
     * Increament elastic searh cache map key id.
     */
    private static void increamentElasticSearhCacheMapKeyId() {
        synchronized (ElasticSearchInterceptor.class) {
            elasticSearhCacheMapKeyId++;
        }
    }

    /**
     * Sets the elastic searh cache map key id.
     *
     * @param id the new elastic searh cache map key id
     */
    private static void setElasticSearhCacheMapKeyId(int id) {
        synchronized (ElasticSearchInterceptor.class) {
            elasticSearhCacheMapKeyId = id;
        }
    }
}
