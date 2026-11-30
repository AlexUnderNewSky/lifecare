import { ApiProperty } from '@nestjs/swagger';
import { User } from '../user.entity';

export class UserResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() email: string;
  @ApiProperty() name: string;
  @ApiProperty() calorieGoal: number;
  @ApiProperty() proteinGoal: number;
  @ApiProperty() carbsGoal: number;
  @ApiProperty() fatGoal: number;
  @ApiProperty() createdAt: Date;

  /** Explicit mapping keeps secrets (password / refresh hashes) out of responses. */
  static fromEntity(user: User): UserResponseDto {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      calorieGoal: user.calorieGoal,
      proteinGoal: user.proteinGoal,
      carbsGoal: user.carbsGoal,
      fatGoal: user.fatGoal,
      createdAt: user.createdAt,
    };
  }
}
