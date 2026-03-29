import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DashboardMetricDocument = HydratedDocument<DashboardMetric>;

@Schema({ timestamps: true, versionKey: false })
export class DashboardMetric {
  @Prop({ required: true })
  label: string;

  @Prop({ required: true, default: 0 })
  value: number;

  @Prop({ required: true, enum: ['up', 'down', 'flat'], default: 'flat' })
  trend: 'up' | 'down' | 'flat';

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;
}

export const DashboardMetricSchema =
  SchemaFactory.createForClass(DashboardMetric);

DashboardMetricSchema.index({ userId: 1 });
