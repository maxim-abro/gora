export type Role = 'admin' | 'user'
export type Profile = {
  id: string
  publicId: string
  email: string
  nickname: string | null
  nicknameChangeAvailableAt: string | null
  role: Role
  emailVerified: boolean
  mustChangePassword: boolean
}
