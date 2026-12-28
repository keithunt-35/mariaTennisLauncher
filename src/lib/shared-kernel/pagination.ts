export type PageRequest = Readonly<{
  page: number;
  pageSize: number;
}>;

export type Page<Value> = Readonly<{
  items: readonly Value[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}>;

export function pageRequest(page = 1, pageSize = 25): PageRequest {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new RangeError("Page must be a positive safe integer.");
  }

  if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new RangeError("Page size must be between 1 and 100.");
  }

  return Object.freeze({ page, pageSize });
}
