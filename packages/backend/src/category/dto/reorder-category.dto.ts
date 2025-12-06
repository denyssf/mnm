import { IsArray, IsString } from 'class-validator';

export class ReorderCategoriesDto {
  @IsArray()
  @IsString({ each: true })
  categoryIds: string[];
}