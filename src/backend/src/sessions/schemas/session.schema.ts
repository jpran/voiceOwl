import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SessionDocument = Session & Document;

@Schema({ timestamps: true })
export class Session {
    @Prop({ required: true })
    sessionId: string;

    @Prop({
        enum: ['initiated', 'active', 'completed', 'failed'],
        default: 'initiated',
    })
    status: string;

    @Prop()
    language: string;

    @Prop({ default: Date.now })
    startedAt: Date;

    @Prop()
    endedAt: Date;

    @Prop({ default: 0 })
    eventCount: number;
}

export const SessionSchema = SchemaFactory.createForClass(Session);

SessionSchema.index({ sessionId: 1 }, { unique: true });
