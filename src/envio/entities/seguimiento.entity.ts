import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Envio } from './envio.entity';
import { EstadoEnvio } from '../../seed/entities/estado-envio.entity';

@Entity('seguimiento')
export class Seguimiento {
  @ApiProperty({ description: 'ID del seguimiento' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID del envío' })
  @Column({ name: 'envio_id', nullable: true })
  envioId: number;

  @ApiProperty({ description: 'ID del estado' })
  @Column({ name: 'estado_id', nullable: true })
  estadoId: number;

  @ApiProperty({ description: 'Ubicación actual', example: 'La Paz', required: false })
  @Column({ type: 'text', nullable: true })
  ubicacion: string;

  @ApiProperty({ description: 'Observaciones', required: false })
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @ApiProperty({ description: 'Fecha del cambio' })
  @CreateDateColumn({ name: 'fecha' })
  fecha: Date;

  @ManyToOne(() => Envio, (envio) => envio.seguimientos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'envio_id' })
  envio: Envio;

  @ManyToOne(() => EstadoEnvio, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'estado_id' })
  estado: EstadoEnvio;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
