import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class TrackEventDto {
  @ApiProperty({ example: 'page_view' })
  @IsString()
  @MaxLength(100)
  eventName: string;

  @ApiPropertyOptional({ example: { page: '/dashboard' } })
  @IsObject()
  @IsOptional()
  properties?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 'session_abc123' })
  @IsString()
  @IsOptional()
  @MaxLength(200)
  sessionId?: string;
}
