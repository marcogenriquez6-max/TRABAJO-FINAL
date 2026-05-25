import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('tipo_paquete')
export class TipoPaquete {
  @ApiProperty({ description: 'ID del tipo de paquete' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nombre del tipo', example: 'Caja', required: false })
  @Column({ length: 50, nullable: true })
  nombre: string;

  @ApiProperty({ description: 'Descripción del tipo', example: 'Paquete en formato de caja estándar' })
  @Column({ type: 'text', nullable: true })
  descripcion: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
