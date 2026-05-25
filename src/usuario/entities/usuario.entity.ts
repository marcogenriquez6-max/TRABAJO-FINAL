import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

@Entity('usuario')
export class Usuario {
  @ApiProperty({ description: 'ID del usuario' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Nombre de usuario', example: 'admin' })
  @Column({ unique: true, length: 50 })
  nombre_usuario: string;

  @ApiProperty({ description: 'Password encriptado' })
  @Column({ type: 'text' })
  password: string;

  @ApiProperty({ description: 'Rol del usuario', example: 'admin', required: false })
  @Column({ length: 50, nullable: true })
  rol: string;

  @ApiProperty({ description: 'Estado del usuario' })
  @Column({ default: true })
  estado: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date;
}
