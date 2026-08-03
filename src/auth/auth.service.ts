import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

export interface User {
  id: string;
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  private readonly usersFilePath = path.join(
    process.cwd(),
    'src',
    'data',
    'users.json',
  );

  constructor(private readonly jwtService: JwtService) {}

  private readUsers(): User[] {
    const raw = fs.readFileSync(this.usersFilePath, 'utf-8');
    return JSON.parse(raw) as User[];
  }

  private writeUsers(users: User[]): void {
    fs.writeFileSync(this.usersFilePath, JSON.stringify(users, null, 2));
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  async register(email: string, password: string): Promise<{ message: string }> {
    const users = this.readUsers();

    if (users.find((u) => u.email === email)) {
      throw new ConflictException('Email already in use');
    }

    const hashed = await bcrypt.hash(password, 10);
    users.push({ id: this.generateId(), email, password: hashed });
    this.writeUsers(users);

    return { message: 'User registered successfully' };
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ accessToken: string }> {
    const users = this.readUsers();
    const user = users.find((u) => u.email === email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    return { accessToken };
  }

  async getProfile(userId: string): Promise<Omit<User, 'password'>> {
    const users = this.readUsers();
    const user = users.find((u) => u.id === userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const { password: _pw, ...profile } = user;
    return profile;
  }
}
