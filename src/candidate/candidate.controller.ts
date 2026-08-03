import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CandidateService } from './candidate.service';
import { CreateParticipantDto, UpdateParticipantDto } from './dto/candidate.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('participants')
@UseGuards(JwtAuthGuard) // all routes require a valid JWT
export class CandidateController {
  constructor(private readonly candidateService: CandidateService) {}

  @Get()
  findAll() {
    return this.candidateService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.candidateService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateParticipantDto) {
    return this.candidateService.create({
      dateOfBirth: body.dateOfBirth,
      condition: body.condition,
    });
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateParticipantDto) {
    return this.candidateService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    this.candidateService.remove(id);
  }
}
