import { Entity, Column, PrimaryGeneratedColumn, ManyToMany, OneToMany, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Cliente } from '../../cliente/entities/cliente.entity';
import { Empleado } from '../../empleado/entities/empleado.entity';

@Entity('sucursal')
export class Sucursal {
  @ApiProperty({ description: 'ID de la sucursal' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nombre de la sucursal', example: 'Sucursal Central' })
  @Column({ length: 100 })
  nombre: string;

  @ApiProperty({ description: 'Dirección de la sucursal', example: 'Av. Principal 456' })
  @Column({ type: 'text' })
  direccion: string;

  @ApiProperty({ description: 'Teléfono de la sucursal', example: '+591 70123456' })
  @Column({ length: 20, nullable: true })
  telefono: string;

  @ApiProperty({ description: 'Ciudad de la sucursal', example: 'La Paz', required: false })
  @Column({ length: 100, nullable: true })
  ciudad: string;

  @ManyToMany(() => Cliente, (cliente) => cliente.sucursales)
  clientes: Cliente[];

  @OneToMany(() => Empleado, (empleado) => empleado.sucursal)
  empleados: Empleado[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
