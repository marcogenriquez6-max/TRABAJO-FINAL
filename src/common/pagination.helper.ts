import { Repository, ObjectLiteral } from 'typeorm';
import { PaginationDto, PaginatedResult } from './pagination.dto';

export async function paginate<T extends ObjectLiteral>(
  repo: Repository<T>,
  paginationDto: PaginationDto,
  alias: string = 'entity',
  relations: string[] = [],
): Promise<PaginatedResult<T>> {
  const { page = 1, limit = 10, sortBy = 'id', order = 'ASC', search = '' } = paginationDto;
  const skip = (page - 1) * limit;

  const qb = repo.createQueryBuilder(alias);

  if (relations.length > 0) {
    relations.forEach(rel => {
      qb.leftJoinAndSelect(`${alias}.${rel}`, rel);
    });
  }

  if (search) {
    const columns = repo.metadata.columns.map(c => c.propertyName);
    const searchConditions = columns
      .filter(col => {
        const type = repo.metadata.findColumnWithPropertyName(col)?.type;
        return type === String || type === 'varchar' || type === 'text';
      })
      .map(col => `${alias}.${col} ILIKE :search`);

    if (searchConditions.length > 0) {
      qb.andWhere(`(${searchConditions.join(' OR ')})`, { search: `%${search}%` });
    }
  }

  const total = await qb.getCount();

  const columnExists = repo.metadata.columns.some(c => c.propertyName === sortBy);
  if (columnExists) {
    qb.orderBy(`${alias}.${sortBy}`, order);
  }

  qb.skip(skip).take(limit);

  const data = await qb.getMany();

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}
