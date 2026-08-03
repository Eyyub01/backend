import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface Participant {
  id: string;
  dateOfBirth?: string;
  condition: string;
  createdAt: string;
}

@Injectable()
export class CandidateService {
  // Use process.cwd() so the path is always relative to the project root,
  // regardless of whether the code is running from src/ or dist/
  private readonly filePath = path.join(
    process.cwd(),
    'src',
    'data',
    'canditates.json',
  );

  private read(): Participant[] {
    const raw = fs.readFileSync(this.filePath, 'utf-8').trim();
    if (!raw) return [];
    return JSON.parse(raw) as Participant[];
  }

  private write(participants: Participant[]): void {
    fs.writeFileSync(this.filePath, JSON.stringify(participants, null, 2));
  }

  private generateId(): string {
    // Format: PT-XXXX
    const participants = this.read();
    const nums = participants
      .map((p) => parseInt(p.id.replace('PT-', ''), 10))
      .filter((n) => !isNaN(n));
    const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
    return `PT-${String(next).padStart(4, '0')}`;
  }

  findAll(): Participant[] {
    return this.read();
  }

  findOne(id: string): Participant {
    const p = this.read().find((c) => c.id === id);
    if (!p) throw new NotFoundException(`Participant ${id} not found`);
    return p;
  }

  create(data: Omit<Participant, 'id' | 'createdAt'>): Participant {
    const participants = this.read();
    const participant: Participant = {
      id: this.generateId(),
      dateOfBirth: data.dateOfBirth,
      condition: data.condition ?? 'Unknown',
      createdAt: new Date().toISOString(),
    };
    participants.push(participant);
    this.write(participants);
    return participant;
  }

  update(id: string, data: Partial<Omit<Participant, 'id' | 'createdAt'>>): Participant {
    const participants = this.read();
    const idx = participants.findIndex((c) => c.id === id);
    if (idx === -1) throw new NotFoundException(`Participant ${id} not found`);
    participants[idx] = { ...participants[idx], ...data };
    this.write(participants);
    return participants[idx];
  }

  remove(id: string): void {
    const participants = this.read();
    const idx = participants.findIndex((c) => c.id === id);
    if (idx === -1) throw new NotFoundException(`Participant ${id} not found`);
    participants.splice(idx, 1);
    this.write(participants);
  }
}
