/**
 * Core 공통 타입 정의
 */

export type UUID = string;

export type Email = string;

export type DateRange = {
  from: Date;
  to: Date;
};

export type PaginationParams = {
  page: number;
  limit: number;
};

export type PaginatedResult<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type SortDirection = 'asc' | 'desc';

export type SortParams<T> = {
  field: keyof T;
  direction: SortDirection;
};
