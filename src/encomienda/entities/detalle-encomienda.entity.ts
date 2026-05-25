import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Encomienda } from './encomienda.entity';
import { TipoPaquete } from '../../seed/entities/tipo-paquete.entity';

@Entity('detalle_encomienda')
export class DetalleEncomienda {
  @ApiProperty({ description: 'ID del detalle' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID de la encomienda' })
  @Column({ name: 'encomienda_id', nullable: true })
  encomiendaId: number;

  @ApiProperty({ description: 'ID del tipo de paquete' })
  @Column({ name: 'tipo_id', nullable: true })
  tipoId: number;

  @ApiProperty({ description: 'Cantidad de paquetes', example: 2, required: false })
  @Column({ nullable: true })
  cantidad: number;

  @ApiProperty({ description: 'Observaciones', required: false })
  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @ManyToOne(() => Encomienda, (encomienda) => encomienda.detalles, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'encomienda_id' })
  encomienda: Encomienda;

  @ManyToOne(() => TipoPaquete, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'tipo_id' })
  tipoPaquete: TipoPaquete;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
