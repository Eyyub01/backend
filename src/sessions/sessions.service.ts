import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class SessionsService implements OnModuleInit {
  private readonly apiBase = 'http://localhost:3000';
  private readonly filePath = path.join(__dirname, '..', 'data', 'session.json');

  async onModuleInit() {
    try {
      const res = await fetch(`${this.apiBase}/experiments?pageSize=100`);
      if (res.ok) {
        const data = await res.json();
        const items = data.items ?? [];
        fs.writeFileSync(this.filePath, JSON.stringify(items, null, 2));
      }
    } catch {
      // experiment API not running yet, keep existing session.json
    }
  }

  async findAll(page?: string, pageSize?: string) {
    const params = new URLSearchParams();
    if (page) params.set('page', page);
    if (pageSize) params.set('pageSize', pageSize);

    const res = await fetch(`${this.apiBase}/experiments?${params}`);
    return res.json();
  }

  async findOne(id: string) {
    const res = await fetch(`${this.apiBase}/experiments/${id}`);
    return res.json();
  }
}
