import { Injectable, inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { BehaviorSubject, type Observable, throwError } from "rxjs"
import { map, catchError } from "rxjs/operators"
import { environment } from "../../environments/environment"
import type { LoginRequest, RegisterRequest, LoginResponse, User, TokenRefreshRequest } from "../models/auth.model"

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private http = inject(HttpClient)
  private apiUrl = `${environment.apiUrl}/auth`
  private currentUserSubject: BehaviorSubject<User | null>
  public currentUser: Observable<User | null>

  constructor() {
    this.currentUserSubject = new BehaviorSubject<User | null>(
      JSON.parse(localStorage.getItem("currentUser") || "null"),
    )
    this.currentUser = this.currentUserSubject.asObservable()
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    console.log(" Environment apiUrl:", environment.apiUrl)
    console.log(" Full API URL:", this.apiUrl)
    console.log(" Making login request to:", `${this.apiUrl}/login`)
    console.log(" Expected proxy should intercept /api/* requests")
    console.log(" Credentials:", credentials)

    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      map((response) => {
        console.log(" Login successful:", response)
        localStorage.setItem("accessToken", response.accessToken)
        localStorage.setItem("refreshToken", response.refreshToken)

        const user: User = {
          username: response.username,
          role: response.role,
        }
        localStorage.setItem("currentUser", JSON.stringify(user))
        this.currentUserSubject.next(user)

        return response
      }),
      catchError((error) => {
        console.error(" Login error details:", error)
        console.error(" Error status:", error.status)
        console.error(" Error URL:", error.url)
        console.error(" If URL shows localhost:4200, proxy is NOT working")
        return this.handleError(error)
      }),
    )
  }

  register(userData: RegisterRequest): Observable<any> {
    console.log(" Making register request to:", `${this.apiUrl}/register`)
    console.log(" Register data:", userData)

    return this.http.post(`${this.apiUrl}/register`, userData).pipe(
      catchError((error) => {
        console.error(" Register error:", error)
        console.error(" Register error URL:", error.url)
        return this.handleError(error)
      }),
    )
  }

  refreshToken(): Observable<any> {
    const refreshToken = localStorage.getItem("refreshToken")
    const request: TokenRefreshRequest = { refreshToken: refreshToken! }

    return this.http.post(`${this.apiUrl}/refresh`, request).pipe(
      map((response: any) => {
        localStorage.setItem("accessToken", response.accessToken)
        localStorage.setItem("refreshToken", response.refreshToken)
        return response
      }),
      catchError(this.handleError),
    )
  }

  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      map(() => {
        this.clearTokens()
      }),
      catchError(() => {
        this.clearTokens()
        return throwError(() => "Logout failed")
      }),
    )
  }

  private clearTokens(): void {
    localStorage.removeItem("accessToken")
    localStorage.removeItem("refreshToken")
    localStorage.removeItem("currentUser")
    this.currentUserSubject.next(null)
  }

  getToken(): string | null {
    return localStorage.getItem("accessToken")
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

  private handleError(error: any) {
    console.error(" Auth Service Error Full Details:", error)
    console.error(" Error status:", error.status)
    console.error(" Error message:", error.message)
    console.error(" Error URL:", error.url)
    return throwError(() => error.error?.message || `HTTP ${error.status}: ${error.message}`)
  }
}
