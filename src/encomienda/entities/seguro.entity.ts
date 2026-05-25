import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Encomienda } from './encomienda.entity';

@Entity('seguro')
export class Seguro {
  @ApiProperty({ description: 'ID del seguro' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID de la encomienda', required: false })
  @Column({ name: 'encomienda_id', unique: true, nullable: true })
  encomiendaId: number;

  @ApiProperty({ description: 'Monto del seguro', example: '20' })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  monto: number;

  @ApiProperty({ description: 'Descripción del seguro', example: 'Seguro básico' })
  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @OneToOne(() => Encomienda, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'encomienda_id' })
  encomienda: Encomienda;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
