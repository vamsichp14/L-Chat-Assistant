import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import {
  reportsApi,
  searchHardwareIds,
  type DeletedFloatingLicenseReportFilters,
  type DeletedLicenseReportFilters,
  type FloatingLicenseReportFilters,
  type StandardLicenseReportFilters,
} from "@/services/api/reports";

export const reportQueryKeys = {
  all: ["reports"] as const,

  hardwareIdSearch: (search: string) =>
    [...reportQueryKeys.all, "hardware-id-search", search] as const,

  standardLicenses: (size: number) =>
    [...reportQueryKeys.all, "standard-licenses", size] as const,

  deletedStandardLicenses: (size: number) =>
    [...reportQueryKeys.all, "deleted-standard-licenses", size] as const,

  deletedStandardLicensesDataset: () =>
    [...reportQueryKeys.all, "deleted-standard-licenses-dataset"] as const,

  filteredStandardLicenses: (size: number, filters: StandardLicenseReportFilters) =>
    [...reportQueryKeys.all, "filtered-standard-licenses", size, filters] as const,

  filteredDeletedLicenses: (size: number, filters: DeletedLicenseReportFilters) =>
    [...reportQueryKeys.all, "filtered-deleted-licenses", size, filters] as const,

  floatingLicenses: (size: number) =>
    [...reportQueryKeys.all, "floating-licenses", size] as const,

  floatingLicensesDataset: () =>
    [...reportQueryKeys.all, "floating-licenses-dataset"] as const,

  deletedFloatingLicensesDataset: () =>
    [...reportQueryKeys.all, "deleted-floating-licenses-dataset"] as const,

  filteredFloatingLicenses: (size: number, filters: FloatingLicenseReportFilters) =>
    [...reportQueryKeys.all, "filtered-floating-licenses", size, filters] as const,

  deletedFloatingLicenses: (size: number) =>
    [...reportQueryKeys.all, "deleted-floating-licenses", size] as const,

  filteredDeletedFloatingLicenses: (size: number, filters: DeletedFloatingLicenseReportFilters) =>
    [
      ...reportQueryKeys.all,
      "filtered-deleted-floating-licenses",
      size,
      filters,
    ] as const,

  floatingConfigurationsDataset: () =>
    [...reportQueryKeys.all, "floating-configurations-dataset"] as const,

  deletedFloatingConfigurationsDataset: () =>
    [...reportQueryKeys.all, "deleted-floating-configurations-dataset"] as const,
};

export interface UseStandardLicensesReportOptions {
  size?: number;
  enabled?: boolean;
}

export const useStandardLicensesReport = (
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey: reportQueryKeys.standardLicenses(size),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getStandardLicenses({ page: pageParam, size }),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled === true,
    retry: false,
  });
};

export const useDeletedStandardLicensesReport = (
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey: reportQueryKeys.deletedStandardLicenses(size),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getDeletedStandardLicenses({ page: pageParam, size }),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled === true,
    retry: false,
  });
};

/**
 * Fetches the COMPLETE legacy Deleted Standard Licenses dataset via
 * GET /report/allstandarddeleted only (page-swept). Filtering is applied
 * client-side over this dataset; POST /report/deletedlicenses is never used.
 */
export const useDeletedStandardLicensesDataset = (
  options: UseStandardLicensesReportOptions = {}
) => {
  return useQuery({
    queryKey: reportQueryKeys.deletedStandardLicensesDataset(),
    queryFn: () => reportsApi.getAllDeletedLicenseRows({ pageSize: 500 }),
    enabled: options.enabled === true,
    retry: false,
  });
};

export const useFilteredStandardLicensesReport = (
  filters: StandardLicenseReportFilters | null,
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey:
      filters !== null
        ? reportQueryKeys.filteredStandardLicenses(size, filters)
        : [...reportQueryKeys.all, "filtered-standard-licenses", size, "inactive"],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getFilteredStandardLicenses({ page: pageParam, size }, filters!),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled !== false && filters !== null,
    retry: false,
  });
};

export const useHardwareIdSearch = (searchText: string) => {
  const [debouncedSearch, setDebouncedSearch] = useState(searchText.trim());
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);
  return useQuery({
    queryKey: reportQueryKeys.hardwareIdSearch(debouncedSearch),
    queryFn: () => searchHardwareIds(debouncedSearch),
    enabled: debouncedSearch.length > 0,
    retry: false,
  });
};

/**
 * Returns the given value only after `delay` ms of it having settled. Used for
 * free-text report filters so a request is not sent on every keystroke. Text is
 * trimmed before being emitted.
 */
export const useDebouncedValue = <T,>(value: T, delay = 450): T => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(
        typeof value === "string" ? (value.trim() as T) : value
      );
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debouncedValue;
};

export const useFilteredDeletedLicensesReport = (
  filters: DeletedLicenseReportFilters | null,
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey:
      filters !== null
        ? reportQueryKeys.filteredDeletedLicenses(size, filters)
        : [...reportQueryKeys.all, "filtered-deleted-licenses", size, "inactive"],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getFilteredDeletedLicenses({ page: pageParam, size }, filters!),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled !== false && filters !== null,
    retry: false,
  });
};

export const useFloatingLicensesReport = (
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey: reportQueryKeys.floatingLicenses(size),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getAllFloatingLicenses({ page: pageParam, size }),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled === true,
    retry: false,
  });
};

export const useFilteredFloatingLicensesReport = (
  filters: FloatingLicenseReportFilters | null,
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey:
      filters !== null
        ? reportQueryKeys.filteredFloatingLicenses(size, filters)
        : [...reportQueryKeys.all, "filtered-floating-licenses", size, "inactive"],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getFilteredFloatingLicenses({ page: pageParam, size }, filters!),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled !== false && filters !== null,
    retry: false,
  });
};

export const useDeletedFloatingLicensesReport = (
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey: reportQueryKeys.deletedFloatingLicenses(size),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getDeletedFloatingLicenses({ page: pageParam, size }),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled === true,
    retry: false,
  });
};

/**
 * Fetches the COMPLETE Active Floating Licenses dataset via the legacy
 * GET /report/allfloatinglicenses (page-swept). Filtering is applied client-side
 * over this dataset; POST /floatinglicenses is never used.
 */
export const useFloatingLicensesDataset = (
  options: UseStandardLicensesReportOptions = {}
) => {
  return useQuery({
    queryKey: reportQueryKeys.floatingLicensesDataset(),
    queryFn: () => reportsApi.getAllFloatingLicenseRows({ pageSize: 500 }),
    enabled: options.enabled === true,
    retry: false,
  });
};

/**
 * Fetches the COMPLETE Deleted Floating Licenses dataset via the legacy
 * GET /report/allfloatingdeleted (page-swept). Filtering is applied client-side
 * over this dataset; POST /deletedfloating is never used.
 */
export const useDeletedFloatingLicensesDataset = (
  options: UseStandardLicensesReportOptions = {}
) => {
  return useQuery({
    queryKey: reportQueryKeys.deletedFloatingLicensesDataset(),
    queryFn: () => reportsApi.getAllDeletedFloatingLicenses({ pageSize: 500 }),
    enabled: options.enabled === true,
    retry: false,
  });
};

export const useFilteredDeletedFloatingLicensesReport = (
  filters: DeletedFloatingLicenseReportFilters | null,
  options: UseStandardLicensesReportOptions = {}
) => {
  const size = options.size ?? 10;
  return useInfiniteQuery({
    queryKey:
      filters !== null
        ? reportQueryKeys.filteredDeletedFloatingLicenses(size, filters)
        : [
            ...reportQueryKeys.all,
            "filtered-deleted-floating-licenses",
            size,
            "inactive",
          ],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      reportsApi.getFilteredDeletedFloatingLicenses(
        { page: pageParam, size },
        filters!
      ),
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: options.enabled !== false && filters !== null,
    retry: false,
  });
};

/**
 * Fetches the COMPLETE Active Floating Configurations dataset via the legacy
 * GET /report/all (page-swept). Filtering is applied client-side; POST
 * /filteredconfigs is never used.
 */
export const useFloatingConfigurationsDataset = (
  options: UseStandardLicensesReportOptions = {}
) => {
  return useQuery({
    queryKey: reportQueryKeys.floatingConfigurationsDataset(),
    queryFn: () => reportsApi.getAllFloatingConfigurationRows({ pageSize: 500 }),
    enabled: options.enabled === true,
    retry: false,
  });
};

/**
 * Fetches the COMPLETE Deleted Floating Configurations dataset via the legacy
 * GET /report/alldeleted (page-swept). Filtering is applied client-side; POST
 * /deletedconfigs is never used.
 */
export const useDeletedFloatingConfigurationsDataset = (
  options: UseStandardLicensesReportOptions = {}
) => {
  return useQuery({
    queryKey: reportQueryKeys.deletedFloatingConfigurationsDataset(),
    queryFn: () => reportsApi.getAllDeletedFloatingConfigurationRows({ pageSize: 500 }),
    enabled: options.enabled === true,
    retry: false,
  });
};
