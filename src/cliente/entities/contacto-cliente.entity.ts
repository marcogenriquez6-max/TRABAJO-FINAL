import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Cliente } from './cliente.entity';

@Entity('contacto_cliente')
export class ContactoCliente {
  @ApiProperty({ description: 'ID del contacto' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nombre del contacto', example: 'María', required: false })
  @Column({ length: 100, nullable: true })
  nombre: string;

  @ApiProperty({ description: 'Teléfono del contacto', example: '+591 70123456', required: false })
  @Column({ length: 20, nullable: true })
  telefono: string;

  @ApiProperty({ description: 'Tipo de contacto', example: 'Emergencia' })
  @Column({ length: 50, nullable: true })
  tipo: string;

  @ApiProperty({ description: 'ID del cliente' })
  @Column({ name: 'cliente_id', nullable: true })
  clienteId: number;

  @ManyToOne(() => Cliente, (cliente) => cliente.contactos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'cliente_id' })
  cliente: Cliente;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
