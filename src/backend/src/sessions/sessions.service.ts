import {Injectable, NotFoundException, BadRequestException, ConflictException} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Session, SessionDocument } from './schemas/session.schema';
import {EventDocument} from "../events/schemas/event.schema";
import { buildPagination } from '../utils/pagination.utils';
import {CreateSessionDto} from "./dto/create-session.dto";

@Injectable()
export class SessionsService {
    constructor(
        @InjectModel(Session.name)
        private sessionModel: Model<SessionDocument>,

        @InjectModel(Event.name)
        private eventModel: Model<EventDocument>,
    ) {}

    async createSession(dto: CreateSessionDto) {
        try {
            const session = await this.sessionModel.create({
                sessionId: dto.sessionId,
                language: dto.language,
                status: 'active',
                startedAt: new Date(),
            });

            return session;
        } catch (error: any) {
            if (error.code === 11000) {
                throw new ConflictException(
                    `Session '${dto.sessionId}' already exists`,
                );
            }
            throw error;
        }
    }

    async getAllSessions(limit: number, offset: number) {
        const [sessions, total] = await Promise.all([
            this.sessionModel
                .find()
                .sort({ createdAt: -1 })
                .skip(offset)
                .limit(limit)
                .lean(),
            this.sessionModel.countDocuments(),
        ]);

        const pagination = buildPagination(total, limit, offset);

        return {
            sessions,
            pagination,
        };
    }

    async completeSession(sessionId: string) {
        const session = await this.sessionModel.findOneAndUpdate({
                sessionId,
                status: 'active',
            },
            {
                $set: {
                    status: 'completed',
                    endedAt: new Date(),
                },
            },
            { new: true },
        );

        if (!session) {
            const existing = await this.sessionModel.findOne({ sessionId });

            if (!existing) {
                throw new NotFoundException('Session not found');
            }

            throw new BadRequestException(
                `Cannot complete session in '${existing.status}' state`,
            );
        }

        return session;
    }

    async getSessionDetail(sessionId: string, limit: number, offset: number) {
        const session = await this.sessionModel.findOne({ sessionId }).lean();

        if (!session) {
            throw new NotFoundException('Session not found');
        }

        const total = await this.eventModel.countDocuments({ sessionId });

        const events= await this.eventModel
                .find({ sessionId })
                .sort({ timestamp: 1 })
                .skip(offset)
                .limit(limit)
                .lean();

        const pagination = buildPagination(total, limit, offset);

        return {
            sessionId: session.sessionId,
            status: session.status,
            startedAt: session.startedAt,
            endedAt: session.endedAt,
            eventCount: total,
            events,
            pagination,
        };
    }

    async failSession(sessionId: string) {
        const session = await this.sessionModel.findOneAndUpdate(
            { sessionId },
            {
                status: 'failed',
                endedAt: new Date(),
            },
            { new: true },
        );

        if (!session) {
            throw new NotFoundException('Session not found');
        }

        if (session.status === 'completed') {
            throw new BadRequestException(
                'Cannot fail a completed session',
            );
        }

        return session;
    }
}

