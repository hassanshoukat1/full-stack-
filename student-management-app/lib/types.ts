export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  email: string
  role?: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  type: string
  username: string
  role: string
}

export interface User {
  username: string
  role: string
}

export interface Student {
  id?: string
  name: string
  email: string
  course: string
}

export interface TokenRefreshRequest {
  refreshToken: string
}

export interface TokenRefreshResponse {
  accessToken: string
  refreshToken: string
  type: string
}
