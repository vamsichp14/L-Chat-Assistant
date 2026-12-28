export interface DPoPRuntimeConfig {
  enabled: boolean;
  headerName?: string;
}
 
export const getDpopConfig = (): DPoPRuntimeConfig => {
  const win = window as any;
  return {
    enabled: !!win.configuration?.APP?.DPOP_ENABLED, // controlled via config.js
    headerName: 'DPoP',
  };
};