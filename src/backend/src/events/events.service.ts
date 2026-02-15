import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from './schemas/event.schema';
import { Session, SessionDocument } from '../sessions/schemas/session.schema';

@Injectable()
export class EventsService {
    constructor(
        @InjectModel(Event.name)
        private eventModel: Model<EventDocument>,
        @InjectModel(Session.name)
        private sessionModel: Model<SessionDocument>,
    ) {}

    async createEvent(
        sessionId: string,
        eventId: string,
        type: string,
        payload: any,
    ) {
        const session = await this.sessionModel.findOne({ sessionId });

        if (!session) {
            throw new NotFoundException('Session not found');
        }

        if (['completed', 'failed'].includes(session.status)) {
            throw new BadRequestException(
                'Cannot add events to completed or failed session',
            );
        }

        try {
            const event = await this.eventModel.create({
                sessionId,
                eventId,
                type,
                payload,
            });

            /**
             * Atomic session update:
             * - increment eventCount
             * - set status to active if still initiated
             */
            await this.sessionModel.updateOne(
                { sessionId },
                {
                    $inc: { eventCount: 1 },
                    $set: { status: 'active' },
                },
            );

            return event;
        } catch (err: any) {
            /**
             * Duplicate event → idempotent return
             */
            if (err.code === 11000) {
                return this.eventModel.findOne({ sessionId, eventId });
            }

            /**
             * If insert fails → mark session failed
             */
            await this.sessionModel.updateOne(
                { sessionId },
                { $set: { status: 'failed' } },
            );

            throw err;
        }
    }

    async getSessionEvents(
        sessionId: string,
        limit: number,
        offset: number,
    ) {
        return this.eventModel
            .find({ sessionId })
            .sort({ timestamp: 1 })
            .skip(offset)
            .limit(limit);
    }
}