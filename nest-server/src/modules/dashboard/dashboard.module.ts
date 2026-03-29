import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import {
  DashboardMetric,
  DashboardMetricSchema,
} from './schemas/dashboard-metric.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DashboardMetric.name, schema: DashboardMetricSchema },
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
