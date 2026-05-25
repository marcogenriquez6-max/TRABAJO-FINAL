import { Entity, Column, PrimaryGeneratedColumn, OneToOne, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Encomienda } from '../../encomienda/entities/encomienda.entity';
import { Sucursal } from '../../sucursal/entities/sucursal.entity';
import { EstadoEnvio } from '../../seed/entities/estado-envio.entity';
import { Seguimiento } from './seguimiento.entity';

@Entity('envio')
export class Envio {
  @ApiProperty({ description: 'ID del envío' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'ID de la encomienda', required: false })
  @Column({ name: 'encomienda_id', nullable: true })
  encomiendaId: number;

  @ApiProperty({ description: 'ID de la sucursal de origen', required: false })
  @Column({ name: 'sucursal_origen_id', nullable: true })
  sucursalOrigenId: number;

  @ApiProperty({ description: 'ID de la sucursal de destino', required: false })
  @Column({ name: 'sucursal_destino_id', nullable: true })
  sucursalDestinoId: number;

  @ApiProperty({ description: 'ID del estado del envío', required: false })
  @Column({ name: 'estado_id', nullable: true })
  estadoId: number;

  @ApiProperty({ description: 'Fecha de envío', required: false })
  @Column({ name: 'fecha_envio', type: 'timestamp', nullable: true })
  fechaEnvio: Date;

  @ApiProperty({ description: 'Fecha estimada de entrega', required: false })
  @Column({ name: 'fecha_estimada', type: 'timestamp', nullable: true })
  fechaEstimada: Date;

  @ApiProperty({ description: 'Costo del envío', example: '50', required: false })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  costo: number;

  @OneToOne(() => Encomienda, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'encomienda_id' })
  encomienda: Encomienda;

  @ManyToOne(() => Sucursal, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sucursal_origen_id' })
  sucursalOrigen: Sucursal;

  @ManyToOne(() => Sucursal, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'sucursal_destino_id' })
  sucursalDestino: Sucursal;

  @ManyToOne(() => EstadoEnvio, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'estado_id' })
  estado: EstadoEnvio;

  @OneToMany(() => Seguimiento, (seguimiento) => seguimiento.envio, { cascade: true })
  seguimientos: Seguimiento[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
