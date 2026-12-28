import { useQuery } from "@tanstack/react-query";

import {
  customersApi,
  mapCustomerRawToContext,
  type CustomerContext,
} from "@/services/api/customers";

export const CUSTOMERS_QUERY_KEY = ["customers"] as const;

export function useCustomers() {
  return useQuery({
    queryKey: CUSTOMERS_QUERY_KEY,

    queryFn: async (): Promise<CustomerContext[]> => {
      const raw = await customersApi.getAll();
      return raw.map(mapCustomerRawToContext);
    },

    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
  });
}
