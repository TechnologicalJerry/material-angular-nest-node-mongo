import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AnalyticsEventDocument = HydratedDocument<AnalyticsEvent>;

@Schema({ timestamps: true, versionKey: false })
export class AnalyticsEvent {
  @Prop({ required: true, trim: true })
  eventName: string;

  @Prop({ type: Object, default: {} })
  properties: Record<string, unknown>;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ default: null })
  sessionId: string | null;

  @Prop({ default: null })
  ipAddress: string | null;
}

export const AnalyticsEventSchema =
  SchemaFactory.createForClass(AnalyticsEvent);

AnalyticsEventSchema.index({ userId: 1, createdAt: -1 });
AnalyticsEventSchema.index({ eventName: 1 });
