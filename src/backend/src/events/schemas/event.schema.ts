import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type EventDocument = Event & Document;

@Schema({ timestamps: true })
export class Event {
    @Prop({ required: true })
    sessionId: string;

    @Prop({ required: true })
    eventId: string;

    @Prop({
        enum: ['user_speech', 'bot_speech', 'system'],
        required: true,
    })
    type: string;

    @Prop({ type: Object })
    payload: any;

    @Prop({ default: Date.now })
    timestamp: Date;
}

export const EventSchema = SchemaFactory.createForClass(Event);

/**
 * Prevent duplicate events per session
 */
EventSchema.index({ sessionId: 1, eventId: 1 }, { unique: true });

/**
 * Optimized ordered retrieval
 */
EventSchema.index({ sessionId: 1, timestamp: 1 });