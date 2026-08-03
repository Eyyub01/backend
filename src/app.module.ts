import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { CandidateModule } from './candidate/candidate.module';
import { SessionsModule } from './sessions/sessions.module';
@Module({
  imports: [AuthModule, CandidateModule, SessionsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
