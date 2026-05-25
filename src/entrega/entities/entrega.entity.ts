import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Envio } from '../../envio/entities/envio.entity';

@Entity('entrega')
export class Entrega {
  @ApiProperty({ description: 'ID de la entrega' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID del envío' })
  @Column({ name: 'envio_id', unique: true, nullable: true })
  envioId: number;

  @ApiProperty({ description: 'Fecha real de entrega', required: false })
  @Column({ name: 'fecha_entrega', type: 'timestamp', nullable: true })
  fechaEntrega: Date;

  @ApiProperty({ description: 'Nombre de quien recibe', example: 'Juan Pérez', required: false })
  @Column({ length: 100, nullable: true })
  nombreRecibe: string;

  @ApiProperty({ description: 'Cédula de quien recibe', example: '12345678', required: false })
  @Column({ length: 20, nullable: true })
  ciRecibe: string;

  @ApiProperty({ description: 'Firma del receptor (URL)', required: false })
  @Column({ type: 'text', nullable: true })
  firma: string;

  @OneToOne(() => Envio, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'envio_id' })
  envio: Envio;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
