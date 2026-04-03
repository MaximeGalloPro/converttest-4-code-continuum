import { Controller, Get, Req, Res } from '@nestjs/common'
import { Request, Response } from 'express'

@Controller()
export class SecurityController {
  /**
   * GET /login
   * Returns login form data: lastUsername and error.
   * Simulates Symfony's AuthenticationUtils behaviour.
   */
  @Get('login')
  loginAction(@Req() req: Request) {
    const cookie: string = (req.headers['cookie'] as string) ?? ''

    // Simulate session-based error: if the cookie indicates a previous auth error
    if (cookie.includes('session-with-auth-error')) {
      return {
        lastUsername: '',
        error: { message: 'Invalid credentials.' },
      }
    }

    // lastUsername could come from a previous failed attempt stored in session
    const lastUsername = cookie.includes('session-with-last-username')
      ? 'last_user'
      : ''

    return {
      lastUsername,
      error: null,
    }
  }

  /**
   * GET /logout
   * In Symfony this is intercepted by the security firewall and never reached.
   * Here we simulate that by redirecting immediately (302).
   */
  @Get('logout')
  logoutAction(@Res() res: Response) {
    return res.redirect('/login')
  }
}
