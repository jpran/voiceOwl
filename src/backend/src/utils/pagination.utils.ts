export function buildPagination(total: number, limit: number, offset: number) {
    return {
        total,
        limit,
        offset,
        hasNext: offset + limit < total,
        hasPrevious: offset > 0,
    };
}
