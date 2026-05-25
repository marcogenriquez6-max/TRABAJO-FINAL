import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Envio } from '../../envio/entities/envio.entity';

@Entity('pago')
export class Pago {
  @ApiProperty({ description: 'ID del pago' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID del envío', required: false })
  @Column({ name: 'envio_id', nullable: true })
  envioId: number;

  @ApiProperty({ description: 'Monto del pago', example: '50', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  monto: number;

  @ApiProperty({ description: 'Método de pago', example: 'Efectivo', required: false })
  @Column({ length: 50, nullable: true })
  metodo: string;

  @ApiProperty({ description: 'Fecha del pago' })
  @CreateDateColumn({ name: 'fecha' })
  fecha: Date;

  @ManyToOne(() => Envio, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'envio_id' })
  envio: Envio;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
