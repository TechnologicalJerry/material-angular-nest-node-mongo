import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersRepository } from '../users/users.repository';
import { UserDocument } from '../users/schemas/user.schema';
import { SigninDto } from './dto/signin.dto';
import { SignupDto } from './dto/signup.dto';

export interface AuthResponse {
  user: { id: string; email: string; name: string };
  token: string;
  expiresIn: number;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async signup(signupDto: SignupDto): Promise<AuthResponse> {
    const exists = await this.usersRepository.existsByEmail(signupDto.email);
    if (exists) {
      throw new ConflictException('Email is already in use');
    }

    const user = await this.usersRepository.create(signupDto);
    return this.buildAuthResponse(user);
  }

  async signin(signinDto: SigninDto): Promise<AuthResponse> {
    const user = await this.usersRepository.findByEmailWithPassword(
      signinDto.email,
    );

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(
      signinDto.password,
      user.password,
    );
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    return this.buildAuthResponse(user);
  }

  private buildAuthResponse(user: UserDocument): AuthResponse {
    const expiresIn = this.configService.get<string>('jwt.expiresIn', '7d');
    const expiresInSeconds = this.parseExpiresInToSeconds(expiresIn);

    const payload = { sub: user._id.toString(), email: user.email };
    const token = this.jwtService.sign(payload);

    return {
      user: {
        id: user._id.toString(),
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
      },
      token,
      expiresIn: expiresInSeconds,
    };
  }

  private parseExpiresInToSeconds(value: string): number {
    const match = value.match(/^(\d+)([smhd])$/);
    if (!match) return 604800;
    const amount = parseInt(match[1], 10);
    const multipliers: Record<string, number> = {
      s: 1,
      m: 60,
      h: 3600,
      d: 86400,
    };
    return amount * (multipliers[match[2]] ?? 1);
  }
}
