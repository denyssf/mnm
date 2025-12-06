import 'reflect-metadata';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  name!: string; // Adicione o '!' aqui
}

export class UpdateCategoryDto {
  @IsString()
  @IsOptional()
  name?: string; // Esta parte já está correta, pois '?' torna a propriedade opcional
}