import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Cliente } from '../../cliente/entities/cliente.entity';
import { DetalleEncomienda } from './detalle-encomienda.entity';
import { Seguro } from './seguro.entity';

@Entity('encomienda')
export class Encomienda {
  @ApiProperty({ description: 'ID de la encomienda' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Código de seguimiento', example: 'ENC001' })
  @Column({ unique: true, length: 50 })
  codigo: string;

  @ApiProperty({ description: 'ID del remitente', required: false })
  @Column({ name: 'remitente_id', nullable: true })
  remitenteId: number;

  @ApiProperty({ description: 'ID del destinatario', required: false })
  @Column({ name: 'destinatario_id', nullable: true })
  destinatarioId: number;

  @ApiProperty({ description: 'Descripción del contenido', required: false })
  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @ApiProperty({ description: 'Peso en kg', example: '5.5', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  peso: number;

  @ApiProperty({ description: 'Volumen', example: '0.3', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  volumen: number;

  @ApiProperty({ description: 'Valor declarado', example: '200', required: false })
  @Column({ name: 'valor_declarado', type: 'decimal', precision: 10, scale: 2, nullable: true })
  valorDeclarado: number;

  @ApiProperty({ description: 'Fecha de registro' })
  @CreateDateColumn({ name: 'fecha_registro' })
  fechaRegistro: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;

  @ManyToOne(() => Cliente, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'remitente_id' })
  remitente: Cliente;

  @ManyToOne(() => Cliente, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'destinatario_id' })
  destinatario: Cliente;

  @OneToMany(() => DetalleEncomienda, (detalle) => detalle.encomienda, { cascade: true })
  detalles: DetalleEncomienda[];

  @OneToOne(() => Seguro, (seguro) => seguro.encomienda, { nullable: true })
  seguro: Seguro;
}
