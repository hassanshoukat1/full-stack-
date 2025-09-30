import {
  HttpInterceptorFn,
  HttpErrorResponse,
  HttpEvent,
  HttpRequest,
  HttpHandlerFn,
} from "@angular/common/http"
import { inject } from "@angular/core"
import {
  catchError,
  switchMap,
  throwError,
  BehaviorSubject,
  filter,
  take,
  Observable,
} from "rxjs"
import { AuthService } from "../services/auth.service"

let isRefreshing = false
const refreshTokenSubject: BehaviorSubject<string | null> = new BehaviorSubject<string | null>(null)

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn,
): Observable<HttpEvent<any>> => {
  const authService = inject(AuthService)
  const token = authService.getToken()

  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    })
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        return handle401Error(req, next, authService)
      }
      return throwError(() => error)
    }),
  )
}

function handle401Error(
  request: HttpRequest<any>,
  next: HttpHandlerFn,
  authService: AuthService,
): Observable<HttpEvent<any>> {
  if (!isRefreshing) {
    isRefreshing = true
    refreshTokenSubject.next(null)

    return authService.refreshToken().pipe(
      switchMap((token: { accessToken: string }) => {
        isRefreshing = false
        refreshTokenSubject.next(token.accessToken)

        return next(
          request.clone({
            setHeaders: {
              Authorization: `Bearer ${token.accessToken}`,
            },
          }),
        )
      }),
      catchError((err) => {
        isRefreshing = false
        authService.logout()
        return throwError(() => err)
      }),
    )
  } else {
    return refreshTokenSubject.pipe(
      filter((token): token is string => token != null),
      take(1),
      switchMap((jwt) => {
        return next(
          request.clone({
            setHeaders: {
              Authorization: `Bearer ${jwt}`,
            },
          }),
        )
      }),
    )
  }
}
