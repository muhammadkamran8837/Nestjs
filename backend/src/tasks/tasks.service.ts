/* eslint-disable prettier/prettier */

/* eslint-disable prettier/prettier */
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  // Create owned by user
  createForUser(dto: CreateTaskDto, userId: number) {
    return this.prisma.task.create({ data: { ...dto, userId } });
  }

  // List only this user's tasks
  findAllForUser(userId: number) {
    return this.prisma.task.findMany({
      where: { userId },
      orderBy: { id: 'desc' },
    });
  }

  // Get one task owned by user
  async findOneOwned(id: number, userId: number) {
    const t = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!t) throw new NotFoundException(`Task ${id} not found`);
    return t;
  }

  // Update only if owned
  async updateOwned(id: number, dto: UpdateTaskDto, userId: number) {
    // combine lookup + update scoped by userId (prevents leaking existence)
    const updated = await this.prisma.task.updateMany({
      where: { id, userId },
      data: dto,
    });
    if (updated.count === 0)
      throw new NotFoundException(`Task ${id} not found`);
    // return the updated row
    return this.findOneOwned(id, userId);
  }

  // Delete only if owned
  async removeOwned(id: number, userId: number) {
    const deleted = await this.prisma.task.deleteMany({
      where: { id, userId },
    });
    if (deleted.count === 0)
      throw new NotFoundException(`Task ${id} not found`);
    return { deleted: true };
  }
}
