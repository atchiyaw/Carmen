import 'next-auth'
import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: 'admin' | 'office_admin' | 'user'
    } & DefaultSession['user']
  }

  interface User {
    id: string
    role: 'admin' | 'office_admin' | 'user'
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: 'admin' | 'office_admin' | 'user'
  }
}


