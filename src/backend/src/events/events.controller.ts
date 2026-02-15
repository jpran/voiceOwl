import {
    Body,
    Controller,
    Get,
    Param,
    Post,
    Query,
} from '@nestjs/common';
import { EventsService } from './events.service';
import { CreateEventDto } from './dto/create-event.dto';
import { PaginationDto } from './dto/pagination.dto';

@Controller('sessions/:sessionId/events')
export class EventsController {
    constructor(private readonly eventsService: EventsService) {}

    @Post()
    create(
        @Param('sessionId') sessionId: string,
        @Body() dto: CreateEventDto,
    ) {
        return this.eventsService.createEvent(
            sessionId,
            dto.eventId,
            dto.type,
            dto.payload,
        );
    }

    @Get()
    getEvents(
        @Param('sessionId') sessionId: string,
        @Query() pagination: PaginationDto,
    ) {
        const limit = pagination.limit ?? 10;
        const offset = pagination.offset ?? 0;
        return this.eventsService.getSessionEvents(
            sessionId,
            limit,
            offset,
        );
    }
}