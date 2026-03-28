import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  AnalyticsEvent,
  AnalyticsEventDocument,
} from './schemas/analytics-event.schema';
import { TrackEventDto } from './dto/track-event.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(AnalyticsEvent.name)
    private readonly eventModel: Model<AnalyticsEventDocument>,
  ) {}

  async trackEvent(
    userId: string,
    dto: TrackEventDto,
    ipAddress: string | null = null,
  ): Promise<{ success: boolean; eventId: string }> {
    const event = await this.eventModel.create({
      ...dto,
      userId: new Types.ObjectId(userId),
      ipAddress,
    });
    return { success: true, eventId: event._id.toString() };
  }

  async getOverview(userId: string) {
    const userObjectId = new Types.ObjectId(userId);

    const [totalEvents, topEvents, recentEvents] = await Promise.all([
      this.eventModel.countDocuments({ userId: userObjectId }),
      this.eventModel
        .aggregate([
          { $match: { userId: userObjectId } },
          { $group: { _id: '$eventName', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
          { $project: { eventName: '$_id', count: 1, _id: 0 } },
        ])
        .exec(),
      this.eventModel
        .find({ userId: userObjectId })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
        .exec(),
    ]);

    return { totalEvents, topEvents, recentEvents };
  }
}
