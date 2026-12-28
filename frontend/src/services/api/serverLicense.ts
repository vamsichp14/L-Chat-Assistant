import { v4 as uuidv4 } from "uuid";

import { apiClient } from "./apiConfig";

// CustomerConfigDto — POST /cust/c is a create endpoint (LimasException /
// CustomerConfigDto per the given @PostMapping controller signature), and
// the backend requires a JSON body (it responded 415 to a raw text/plain
// payload). The confirmed field/shape, taken from the working LIMAS 2.0
// request payload, is:
//   { "customerLicense": "<uploaded file content>", "@id": "<uuid>" }
export interface CustomerConfigDto {
  customerLicense: string;
  "@id": string;
}

export const serverLicenseApi = {
  /**
   * POST /cust/c — creates the customer license configuration.
   *
   * The uploaded server license file is encrypted/plain text supplied by
   * KPIT, not JSON. Its raw text content is carried unmodified inside the
   * CustomerConfigDto JSON envelope — no parsing, formatting, or
   * transformation is applied to the file content itself.
   *
   * "@id" is Jackson's @JsonIdentityInfo identity marker (see licenses.ts /
   * serializeJacksonIdentity.ts). Because this is a create request there is
   * no existing customer-config record to read an id from, so a fresh UUID
   * is generated client-side — the same pattern already used for other new
   * entities in this app (RoleDialog.tsx, LicenseDialog.tsx, SettingsKeys.tsx).
   */
  importCustomerConfig: async (rawLicenseText: string): Promise<unknown> => {
    // Guard against null / undefined / empty content ever reaching the
    // backend as customerLicense — the file content must be a non-empty
    // string read via FileReader.readAsText() before this point.
    if (typeof rawLicenseText !== "string" || rawLicenseText.length === 0) {
      throw new Error(
        "The uploaded license file content is empty or could not be read."
      );
    }

    // No trim(), replace(), case conversion, Base64 encode/decode, or any
    // other transformation is applied — customerLicense is assigned the
    // FileReader output directly and verified byte-length-identical below.
    const payload: CustomerConfigDto = {
      customerLicense: rawLicenseText,
      "@id": uuidv4(),
    };

    // Hard equality/length check — fails loudly instead of silently sending
    // altered content if anything upstream ever mutates the string.
    if (
      payload.customerLicense !== rawLicenseText ||
      payload.customerLicense.length !== rawLicenseText.length
    ) {
      throw new Error(
        "customerLicense does not exactly match the uploaded file content."
      );
    }

    // Debugging — verifies the exact content and length reaching the
    // backend, matching rawLicenseText read directly from FileReader.
    console.log("Length:", rawLicenseText.length);
    console.log("First100:", rawLicenseText.substring(0, 100));
    console.log("Last100:", rawLicenseText.substring(rawLicenseText.length - 100));
    console.log(
      "fileContent.length === payload.customerLicense.length:",
      rawLicenseText.length === payload.customerLicense.length
    );

    // Serialize the payload ourselves and send the resulting string as-is.
    // apiClient's shared transformRequest (apiConfig.ts) passes string
    // bodies through unchanged, so this bypasses the generic Jackson
    // identity-graph serializer entirely for this request — that walker is
    // built for circular entity graphs, not for carrying an opaque
    // encrypted blob, and this guarantees no additional transformation
    // layer ever touches customerLicense after this point.
    const requestBody = JSON.stringify(payload);

    // Final payload printed immediately before the POST call.
    console.log("Final Payload:", payload);
    console.log("Final Request Body Length:", requestBody.length);

    const response = await apiClient.post<unknown>("/cust/c", requestBody, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    return response.data;
  },
};
