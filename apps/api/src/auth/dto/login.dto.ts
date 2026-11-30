import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'demo@lifecare.dev' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Demo12345' })
  @IsString()
  @MaxLength(72)
  password: string;
}
