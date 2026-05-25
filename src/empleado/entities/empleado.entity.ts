import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Sucursal } from '../../sucursal/entities/sucursal.entity';

@Entity('empleado')
export class Empleado {
  @ApiProperty({ description: 'ID del empleado' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nombre del empleado', example: 'Carlos', required: false })
  @Column({ length: 100, nullable: true })
  nombre: string;

  @ApiProperty({ description: 'Apellido del empleado', example: 'García', required: false })
  @Column({ length: 100, nullable: true })
  apellido: string;

  @ApiProperty({ description: 'Cargo del empleado', example: 'Repartidor', required: false })
  @Column({ length: 100, nullable: true })
  cargo: string;

  @ApiProperty({ description: 'Teléfono del empleado', example: '+591 70123456', required: false })
  @Column({ length: 20, nullable: true })
  telefono: string;

  @ApiProperty({ description: 'ID de la sucursal', required: false })
  @Column({ name: 'sucursal_id', nullable: true })
  sucursalId: number;

  @ManyToOne(() => Sucursal, (sucursal) => sucursal.empleados, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'sucursal_id' })
  sucursal: Sucursal;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
