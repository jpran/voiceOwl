import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateSessionDto {
    @IsString()
    @IsNotEmpty()
    sessionId: string;

    @IsOptional()
    @IsString()
    language?: string;
}