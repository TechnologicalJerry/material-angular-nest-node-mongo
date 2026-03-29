import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  DashboardMetric,
  DashboardMetricDocument,
} from './schemas/dashboard-metric.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(DashboardMetric.name)
    private readonly metricModel: Model<DashboardMetricDocument>,
  ) {}

  async getSummary(userId: string) {
    const metrics = await this.metricModel
      .find({ userId: new Types.ObjectId(userId) })
      .lean()
      .exec();

    return {
      title: 'Dashboard Summary',
      metrics: metrics.map((m) => ({
        label: m.label,
        value: m.value,
        trend: m.trend,
      })),
    };
  }

  async getMetrics(userId: string, page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.metricModel
        .find({ userId: new Types.ObjectId(userId) })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.metricModel.countDocuments({ userId: new Types.ObjectId(userId) }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async seedDefaultMetrics(userId: string): Promise<void> {
    const existing = await this.metricModel.countDocuments({
      userId: new Types.ObjectId(userId),
    });
    if (existing > 0) return;

    const seeds = [
      { label: 'Total Users', value: 1240, trend: 'up' },
      { label: 'Active Sessions', value: 89, trend: 'flat' },
      { label: 'Revenue', value: 52300, trend: 'up' },
      { label: 'Bounce Rate', value: 34, trend: 'down' },
    ];

    await this.metricModel.insertMany(
      seeds.map((s) => ({ ...s, userId: new Types.ObjectId(userId) })),
    );
  }
}
