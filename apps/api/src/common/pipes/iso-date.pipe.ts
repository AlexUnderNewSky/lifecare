import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isValidIsoDate } from '../utils/date.util';

/** Validates date route params such as `/mood/2026-11-26`. */
@Injectable()
export class IsoDatePipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidIsoDate(value)) {
      throw new BadRequestException(`"${value}" is not a valid date (expected YYYY-MM-DD)`);
    }
    return value;
  }
}
