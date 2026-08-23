import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';

import {
  isValidAssignProject,
  isValidCreateEmployee,
  isValidUpdateEmployee,
} from './dto/employee.dto';
import type {
  AssignProjectDto,
  CreateEmployeeDto,
  UpdateEmployeeDto,
} from './dto/employee.dto';
import { EmployeesService } from './employees.service';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  findAll() {
    return this.employeesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.employeesService.findOne(id);
  }

  @Post()
  create(@Body() body: CreateEmployeeDto) {
    if (!isValidCreateEmployee(body)) {
      throw new BadRequestException(
        'body must contain name, email, department (a Department member such as "DataAi"), ' +
          'team, role and experienceYears; skills must be {name, proficiency 1..5}',
      );
    }
    return this.employeesService.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: UpdateEmployeeDto) {
    if (!isValidUpdateEmployee(body)) {
      throw new BadRequestException(
        'body must contain at least one valid employee field to change',
      );
    }
    return this.employeesService.update(id, body);
  }

  /** Soft delete — the row and its history survive, see EmployeesService.remove. */
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.employeesService.remove(id);
  }

  @Post(':id/assignments')
  assign(@Param('id') id: string, @Body() body: AssignProjectDto) {
    if (!isValidAssignProject(body)) {
      throw new BadRequestException('body must contain a projectId string');
    }
    return this.employeesService.assignToProject(id, body);
  }

  @Delete(':id/assignments')
  unassign(@Param('id') id: string) {
    return this.employeesService.unassignAll(id);
  }
}
