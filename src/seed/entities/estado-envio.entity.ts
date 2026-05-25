import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('estado_envio')
export class EstadoEnvio {
  @ApiProperty({ description: 'ID del estado de envío' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nombre del estado', example: 'Registrado', required: false })
  @Column({ length: 50, nullable: true })
  nombre: string;

  @ApiProperty({ description: 'Descripción del estado', required: false })
  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @ApiProperty({ description: 'Orden del estado en el flujo', required: false })
  @Column({ nullable: true, default: 0 })
  orden: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
