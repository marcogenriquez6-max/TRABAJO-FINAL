import { Entity, Column, PrimaryGeneratedColumn, OneToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Pago } from '../../pago/entities/pago.entity';

@Entity('factura')
export class Factura {
  @ApiProperty({ description: 'ID de la factura' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Número de factura', example: 'FAC-ENC001', required: false })
  @Column({ name: 'numero_factura', length: 50, nullable: true })
  numeroFactura: string;

  @ApiProperty({ description: 'ID del pago' })
  @Column({ name: 'pago_id', unique: true, nullable: true })
  pagoId: number;

  @ApiProperty({ description: 'NIT del cliente', required: false })
  @Column({ length: 20, nullable: true })
  nit: string;

  @ApiProperty({ description: 'Razón social del cliente', required: false })
  @Column({ name: 'razon_social', length: 150, nullable: true })
  razonSocial: string;

  @ApiProperty({ description: 'Dirección del cliente', required: false })
  @Column({ length: 255, nullable: true })
  direccion: string;

  @ApiProperty({ description: 'Subtotal antes de impuestos', example: '100.00', required: false })
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, default: 0 })
  subtotal: number;

  @ApiProperty({ description: 'Impuesto (IVA u otro)', example: '13.00', required: false })
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, default: 0 })
  impuesto: number;

  @ApiProperty({ description: 'Descuento aplicado', example: '5.00', required: false })
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, default: 0 })
  descuento: number;

  @ApiProperty({ description: 'Total final', example: '108.00', required: false })
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, default: 0 })
  total: number;

  @ApiProperty({ description: 'Código QR de la factura', required: false })
  @Column({ name: 'codigo_qr', type: 'text', nullable: true })
  codigoQr: string;

  @ApiProperty({ description: 'Observaciones adicionales', required: false })
  @Column({ type: 'text', nullable: true })
  observacion: string;

  @ApiProperty({ description: 'Fecha de emisión' })
  @CreateDateColumn({ name: 'fecha' })
  fecha: Date;

  @OneToOne(() => Pago, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'pago_id' })
  pago: Pago;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
