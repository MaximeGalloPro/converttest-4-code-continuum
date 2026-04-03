import { IsEmail, IsNotEmpty } from 'class-validator'

export class User {
  id?: number

  @IsNotEmpty()
  fullName!: string

  @IsNotEmpty()
  username!: string

  @IsNotEmpty()
  @IsEmail()
  email!: string

  @IsNotEmpty()
  password!: string

  roles: string[] = []

  /**
   * Returns the roles granted to the user.
   * Always includes ROLE_USER as a minimum.
   */
  getRoles(): string[] {
    const roles = [...this.roles]

    if (!roles.includes('ROLE_USER')) {
      roles.push('ROLE_USER')
    }

    return [...new Set(roles)]
  }

  /**
   * Returns null (bcrypt salt is built-in — UserInterface compliance).
   */
  getSalt(): null {
    return null
  }

  /**
   * Removes sensitive data from the user (UserInterface compliance).
   */
  eraseCredentials(): void {
    // No plain-text password to erase
  }

  getUsername(): string {
    return this.username
  }

  getPassword(): string {
    return this.password
  }
}
