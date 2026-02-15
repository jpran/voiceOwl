import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { SessionsService } from './sessions.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { PaginationDto } from '../events/dto/pagination.dto';

@Controller('sessions')
export class SessionsController {
    constructor(private readonly sessionsService: SessionsService) {}

    @Post()
    create(@Body() dto: CreateSessionDto) {
        return this.sessionsService.createSession(dto);
    }

    @Get()
    getAll(
        @Query() pagination: PaginationDto,
    ) {
        return this.sessionsService.getAllSessions(
            pagination.limit ?? 10,
            pagination.offset ?? 0,
        );
    }

    @Patch(':sessionId/complete')
    complete(@Param('sessionId') sessionId: string) {
        return this.sessionsService.completeSession(sessionId);
    }

    @Patch(':sessionId/fail')
    failSession(@Param('sessionId') sessionId: string) {
        return this.sessionsService.failSession(sessionId);
    }

    @Get(':sessionId')
    getSessionDetail(
        @Param('sessionId') sessionId: string,
        @Query() pagination: PaginationDto,
    ) {
        const limit = pagination.limit ?? 10;
        const offset = pagination.offset ?? 0;
        return this.sessionsService.getSessionDetail(
            sessionId,
            limit,
            offset,
        );
    }
}