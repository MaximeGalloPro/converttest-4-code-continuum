import { registerDecorator, ValidationOptions } from 'class-validator'

/**
 * Custom @IsTrue() decorator compatible with class-validator 0.14.x
 * (IsTrue n'est pas exporté dans cette version).
 *
 * Vérifie que la valeur est strictement égale à `true`.
 * Le nom du constraint est `isTrue` pour correspondre aux attentes des tests.
 */
export function IsTrue(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isTrue',
      target: (object as { constructor: Function }).constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: unknown): boolean {
          return value === true
        },
        defaultMessage(): string {
          return `${propertyName} must be true`
        },
      },
    })
  }
}
