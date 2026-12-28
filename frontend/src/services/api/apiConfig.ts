import axios, {
  type InternalAxiosRequestConfig,
} from "axios";
import * as DPoP from "dpop";
import { User } from "oidc-client-ts";

import {
  resolveJacksonIdentity,
} from "./resolveJacksonIdentity";
import {
  serializeJacksonIdentity,
} from "./serializeJacksonIdentity";
import {
  getOidcConfig,
} from "@/config/authConfig";
import {
  getDpopConfig,
} from "@/config/dpopConfig.ts";
import {
  shouldEnablePoP,
} from "@/config/authProvider.js";
import {
  getOrCreatePopKeyPair,
} from "@/services/auth/pop/PopKeyManager.js";
import {
  createPopSignatureClaim,
} from "@/services/auth/pop/SignedHttpRequest.js";
import {
  getOrCreateDpopKeyPair,
} from "@/services/auth/dpop/DpopKeyManager.js";

/**
 * Generates a DPoP proof for the given
 * request URL, method, and ID token.
 */
export async function generateDpopProof(
  url: string,
  method: string,
  idToken: string | undefined
): Promise<string> {
  const keyPair =
    await getOrCreateDpopKeyPair();

  const proof = await (
    DPoP as any
  ).generateProof(
    {
      privateKey:
        keyPair.privateKey,
      publicKey:
        keyPair.publicKey,
    },
    url,
    method,
    undefined,
    idToken || undefined
  );

  return proof;
}

// API configuration
const runtimeWindow =
  window as any;

export const API_BASE_URL =
  runtimeWindow.configuration
    ?.APP?.API?.BASE_URL;

export const TIMEOUT =
  runtimeWindow.configuration
    ?.APP?.API?.TIMEOUT;

/**
 * Determines whether a value should be
 * processed by the Jackson identity
 * serialization logic.
 *
 * Only objects and arrays are processed.
 * Binary values, FormData, and streams
 * are left unchanged.
 */
function isProcessable(
  value: unknown
): boolean {
  if (value == null) {
    return false;
  }

  if (
    typeof value !== "object"
  ) {
    return false;
  }

  const possibleBinary =
    value as any;

  if (
    typeof possibleBinary.pipe ===
    "function"
  ) {
    return false;
  }

  if (
    value instanceof FormData
  ) {
    return false;
  }

  if (
    value instanceof Blob
  ) {
    return false;
  }

  return true;
}

/**
 * Reads a header value without depending
 * on the exact capitalization used by
 * Axios or the caller.
 */
function getContentType(
  headers: InternalAxiosRequestConfig["headers"]
): string {
  const axiosHeaders =
    headers as any;

  const headerValue =
    typeof axiosHeaders?.get ===
    "function"
      ? axiosHeaders.get(
          "Content-Type"
        )
      : axiosHeaders?.[
          "Content-Type"
        ] ??
        axiosHeaders?.[
          "content-type"
        ];

  return typeof headerValue ===
    "string"
    ? headerValue
    : "";
}

/**
 * Builds the complete request URL for PoP
 * and DPoP proof generation.
 */
function buildRequestUrl(
  baseUrl: string,
  requestPath: string
): string {
  const isAbsoluteUrl =
    /^https?:\/\//i.test(
      requestPath
    );

  if (isAbsoluteUrl) {
    return requestPath;
  }

  if (!baseUrl) {
    return requestPath;
  }

  const normalizedBaseUrl =
    baseUrl.endsWith("/")
      ? baseUrl.slice(0, -1)
      : baseUrl;

  const normalizedPath =
    requestPath.startsWith("/")
      ? requestPath
      : `/${requestPath}`;

  return `${normalizedBaseUrl}${normalizedPath}`;
}

/**
 * Creates the shared Axios client.
 */
export const apiClient =
  axios.create({
    baseURL: API_BASE_URL,
    timeout: TIMEOUT,
    headers: {
      "Content-Type":
        "application/json",
    },
  });

/**
 * Request interceptor.
 *
 * Adds Bearer, DPoP, or PoP authentication
 * information depending on the configured
 * authentication mode.
 */
apiClient.interceptors.request.use(
  async (
    config:
      InternalAxiosRequestConfig
  ) => {
    const usePoP =
      shouldEnablePoP();

    if (usePoP) {
      console.log(
        "[PoP] Using PoP token for API request"
      );

      try {
        const baseUrl =
          config.baseURL ?? "";

        const requestPath =
          config.url ?? "";

        const fullUrl =
          buildRequestUrl(
            baseUrl,
            requestPath
          );

        const httpMethod =
          (
            config.method ??
            "GET"
          ).toUpperCase();

        const oidcUser =
          sessionStorage.getItem(
            `oidc.user:${getOidcConfig().authority}:${getOidcConfig().client_id}`
          );

        let idToken:
          | string
          | undefined;

        if (oidcUser) {
          try {
            const parsedUser =
              JSON.parse(
                oidcUser
              );

            idToken =
              parsedUser.id_token;

            console.log(
              "[PoP] Got ID token from OIDC storage"
            );
          } catch (error) {
            console.warn(
              "[PoP] Could not parse OIDC user from storage:",
              error
            );
          }
        }

        if (!idToken) {
          throw new Error(
            "No ID token is available in OIDC storage. The user must be authenticated."
          );
        }

        config.headers.Authorization =
          `Bearer ${idToken}`;

        let bodyForSignature:
          | string
          | undefined;

        let transformedData =
          config.data;

        if (
          config.data !==
            undefined &&
          config.data !== null
        ) {
          const contentType =
            getContentType(
              config.headers
            );

          if (
            contentType.includes(
              "application/json"
            ) &&
            isProcessable(
              config.data
            )
          ) {
            transformedData =
              JSON.stringify(
                serializeJacksonIdentity(
                  config.data
                )
              );

            bodyForSignature =
              transformedData;
          } else {
            bodyForSignature =
              typeof config.data ===
              "string"
                ? config.data
                : JSON.stringify(
                    config.data
                  );
          }

          console.log(
            `[PoP] Body for signature length: ${
              typeof bodyForSignature ===
              "string"
                ? bodyForSignature.length
                : "N/A"
            }`
          );
        }

        const popKeyPair =
          await getOrCreatePopKeyPair();

        const signature =
          await createPopSignatureClaim(
            popKeyPair,
            {
              method:
                httpMethod,
              uri: fullUrl,
              body:
                bodyForSignature,
            }
          );

        if (
          transformedData !==
          config.data
        ) {
          config.data =
            transformedData;
        }

        (
          config.headers as any
        )[
          "X-PoP-Signature"
        ] = signature;

        console.log(
          `[PoP] Added X-PoP-Signature for ${httpMethod} ${fullUrl}`
        );

        return config;
      } catch (error) {
        console.error(
          "[PoP] Failed to generate the required PoP signature.",
          error
        );

        const errorMessage =
          error instanceof Error
            ? error.message
            : String(error);

        throw new Error(
          `[PoP] Failed to generate required PoP signature: ${errorMessage}`
        );
      }
    }

    /*
     * Standard OIDC, Bearer, or DPoP flow.
     */
    const oidcUser =
      sessionStorage.getItem(
        `oidc.user:${getOidcConfig().authority}:${getOidcConfig().client_id}`
      );

    if (!oidcUser) {
      return config;
    }

    const user =
      User.fromStorageString(
        oidcUser
      );

    const idToken =
      user.id_token;

    if (!idToken) {
      return config;
    }

    const dpopConfig =
      getDpopConfig();

    const baseUrl =
      config.baseURL ?? "";

    const requestPath =
      config.url ?? "";

    const fullUrl =
      buildRequestUrl(
        baseUrl,
        requestPath
      );

    const httpMethod =
      (
        config.method ??
        "GET"
      ).toUpperCase();

    if (
      dpopConfig.enabled
    ) {
      const dpopProof =
        await generateDpopProof(
          fullUrl,
          httpMethod,
          idToken
        );

      config.headers.Authorization =
        `DPoP ${idToken}`;

      (
        config.headers as any
      )[
        dpopConfig.headerName
      ] = dpopProof;

      console.log(
        `[DPoP] Added DPoP proof for ${httpMethod} ${fullUrl}`
      );
    } else {
      config.headers.Authorization =
        `Bearer ${idToken}`;
    }

    return config;
  },

  (error) =>
    Promise.reject(error)
);

/**
 * Serializes plain JSON request bodies
 * using the Jackson identity serializer.
 */
apiClient.defaults.transformRequest =
  [
    (
      data,
      headers
    ) => {
      /*
       * Data may already have been serialized
       * by the PoP interceptor.
       */
      if (
        typeof data === "string"
      ) {
        return data;
      }

      const headerValue =
        typeof (
          headers as any
        )?.get === "function"
          ? (
              headers as any
            ).get(
              "Content-Type"
            )
          : (
              headers as any
            )?.[
              "Content-Type"
            ] ??
            (
              headers as any
            )?.[
              "content-type"
            ];

      const contentType =
        typeof headerValue ===
        "string"
          ? headerValue
          : "";

      if (
        contentType.includes(
          "application/json"
        ) &&
        isProcessable(data)
      ) {
        return JSON.stringify(
          serializeJacksonIdentity(
            data
          )
        );
      }

      return data;
    },
  ];

/**
 * Response interceptor.
 *
 * Attempts to resolve Jackson identity
 * references for successful JSON responses.
 *
 * If identity resolution fails, the original
 * successful response is retained. This
 * prevents a successful HTTP 2xx response
 * from being incorrectly treated as a
 * failed Axios request.
 */
apiClient.interceptors.response.use(
  (response) => {
    const contentType =
      response.headers?.[
        "content-type"
      ];

    // The expiring-licenses endpoints (/license/e/... and /license/m/...) use
    // their own Jackson identity registry inside the mapper. Applying the global
    // resolver here converts the Spring Page object to a string before the
    // service receives it, so these two URL patterns are bypassed.
    const requestUrl = response.config.url ?? "";
    const isExpiringLicenseRequest =
      /\/license\/[em]\//.test(requestUrl);

    if (isExpiringLicenseRequest) {
      // Temporary diagnostic — remove after bypass is confirmed
      console.log(
        "[JacksonIdentity] Expiring license bypass:",
        {
          requestUrl,
          isExpiringLicenseRequest,
          responseDataType: typeof response.data,
          responseDataLength:
            typeof response.data === "string"
              ? response.data.length
              : null,
          responseDataStart:
            typeof response.data === "string"
              ? response.data.slice(0, 150)
              : null,
          contentIsArray:
            response.data !== null &&
            typeof response.data === "object" &&
            Array.isArray(
              (response.data as { content?: unknown }).content
            ),
        }
      );
    }

    if (!isExpiringLicenseRequest) {
      const shouldResolveIdentity =
        response.data !== null &&
        response.data !== undefined &&
        typeof response.data === "object" &&
        typeof contentType === "string" &&
        contentType.includes("application/json");

      if (!shouldResolveIdentity) {
        return response;
      }

      /*
       * Preserve the original parsed response.
       * If identity resolution fails, Axios
       * should still resolve the successful
       * HTTP request.
       */
      const originalData = response.data;

      try {
        response.data =
          resolveJacksonIdentity(originalData);
      } catch (error) {
        response.data = originalData;

        console.warn(
          "[API] Jackson identity resolution failed. Using the original response data.",
          {
            method: response.config.method?.toUpperCase(),
            url: response.config.url,
            status: response.status,
            error,
          }
        );
      }
    }

    return response;
  },

  (error) => {
    if (
      error.response?.status ===
      401
    ) {
      console.error(
        "Unauthorized access. The token may be expired or invalid."
      );
    }

    return Promise.reject(
      error
    );
  }
);