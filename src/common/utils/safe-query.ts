import { BadRequestException } from '@nestjs/common';
import { SelectQueryBuilder } from 'typeorm';

/**
 * 仅允许按主实体已声明的列排序，避免 sortBy/sortOrder 直接拼入 SQL。
 */
export function applySafeOrderBy<T>(
  queryBuilder: SelectQueryBuilder<T>,
  alias: string,
  sortBy?: string,
  sortOrder?: string,
): SelectQueryBuilder<T> {
  if (!sortBy || !sortOrder) return queryBuilder;
  const order = String(sortOrder).toUpperCase();
  if (order !== 'ASC' && order !== 'DESC') {
    throw new BadRequestException('排序方式错误');
  }
  const field = String(sortBy);
  const metadata = queryBuilder.expressionMap.mainAlias?.metadata;
  const column = metadata?.columns.find(
    (col) => col.propertyName === field || col.databaseName === field,
  );
  if (!column) {
    throw new BadRequestException('排序字段错误');
  }
  return queryBuilder.addOrderBy(`${alias}.${column.propertyName}`, order);
}
