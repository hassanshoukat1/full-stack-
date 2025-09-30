import type { LoginRequest, RegisterRequest, LoginResponse, User, TokenRefreshResponse } from "./types"

const API_BASE_URL = "http://localhost:8080/api"

class AuthService {
  private currentUser: User | null = null

  constructor() {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("currentUser")
      this.currentUser = storedUser ? JSON.parse(storedUser) : null
    }
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Login failed")
    }

    const data: LoginResponse = await response.json()

    // Store tokens
    localStorage.setItem("accessToken", data.accessToken)
    localStorage.setItem("refreshToken", data.refreshToken)

    // Store user info
    const user: User = {
      username: data.username,
      role: data.role,
    }
    localStorage.setItem("currentUser", JSON.stringify(user))
    this.currentUser = user

    return data
  }

  async register(userData: RegisterRequest): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || "Registration failed")
    }
  }

  async refreshToken(): Promise<TokenRefreshResponse> {
    const refreshToken = localStorage.getItem("refreshToken")
    if (!refreshToken) {
      throw new Error("No refresh token available")
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    })

    if (!response.ok) {
      this.logout()
      throw new Error("Token refresh failed")
    }

    const data: TokenRefreshResponse = await response.json()
    localStorage.setItem("accessToken", data.accessToken)
    localStorage.setItem("refreshToken", data.refreshToken)

    return data
  }

  logout(): void {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    localStorage.removeItem("currentUser")
    this.currentUser = null
  }

  getToken(): string | null {
    return localStorage.getItem("accessToken")
  }

  getCurrentUser(): User | null {
    return this.currentUser
  }

  isAuthenticated(): boolean {
    const token = this.getToken()
    return !!token && !this.isTokenExpired(token)
  }

  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]))
      return payload.exp < Date.now() / 1000
    } catch {
      return true
    }
  }
}

export const authService = new AuthService()
