import { IsNotEmpty, IsObject, IsString, IsIn } from 'class-validator';

export class CreateEventDto {
    @IsString()
    @IsNotEmpty()
    eventId: string;

    @IsString()
    @IsIn(['user_speech', 'bot_speech', 'system'])
    type: string;

    @IsObject()
    payload: any;
}