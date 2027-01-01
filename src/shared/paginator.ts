export function paginator(page: number, pageSize: number) {
  return {
    getMeta: (totalItems: number) => {
      return {
        page,
        pageSize,
        totalItems,
        totalPages: Math.ceil(totalItems / pageSize),
      };
    },
    getOffset: () => {
      return (page - 1) * pageSize;
    },
  };
}
