import { registerDecorator, ValidationOptions } from 'class-validator';
import { isValidIsoDate } from '../utils/date.util';

/** class-validator decorator for calendar dates in YYYY-MM-DD format. */
export function IsIsoDate(options?: ValidationOptions) {
  return (object: object, propertyName: string) => {
    registerDecorator({
      name: 'isIsoDate',
      target: object.constructor,
      propertyName,
      options: { message: `${propertyName} must be a date in YYYY-MM-DD format`, ...options },
      validator: {
        validate: (value: unknown) => typeof value === 'string' && isValidIsoDate(value),
      },
    });
  };
}
