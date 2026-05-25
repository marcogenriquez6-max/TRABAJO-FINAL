import { IsOptional, IsInt, Min, Max, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class PaginationDto {
  @ApiProperty({ description: 'Número de página', example: 1, required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiProperty({ description: 'Elementos por página', example: 10, required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;

  @ApiProperty({ description: 'Campo por el cual ordenar', example: 'id', required: false })
  @IsOptional()
  @IsString()
  sortBy: string = 'id';

  @ApiProperty({ description: 'Dirección de ordenamiento', example: 'ASC', required: false, default: 'ASC' })
  @IsOptional()
  @IsString()
  order: 'ASC' | 'DESC' = 'ASC';

  @ApiProperty({ description: 'Término de búsqueda', example: '', required: false })
  @IsOptional()
  @IsString()
  search?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
