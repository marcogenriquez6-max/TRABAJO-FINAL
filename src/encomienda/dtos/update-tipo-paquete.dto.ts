import { PartialType } from '@nestjs/swagger';
import { CreateTipoPaqueteDto } from './create-tipo-paquete.dto';

export class UpdateTipoPaqueteDto extends PartialType(CreateTipoPaqueteDto) {}