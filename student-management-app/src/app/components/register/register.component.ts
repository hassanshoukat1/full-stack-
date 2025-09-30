import { Component, type OnInit, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { Router, RouterModule } from "@angular/router"
import { AuthService } from "../../services/auth.service"

@Component({
  selector: "app-register",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: "./register.component.html",
  styleUrls: ["./register.component.css"],
})
export class RegisterComponent implements OnInit {
  private formBuilder = inject(FormBuilder)
  private router = inject(Router)
  private authService = inject(AuthService)

  registerForm!: FormGroup
  loading = false
  submitted = false
  error = ""
  success = ""

  constructor() {
    if (this.authService.currentUserValue) {
      this.router.navigate(["/dashboard"])
    }
  }

  ngOnInit() {
    this.registerForm = this.formBuilder.group(
      {
        username: ["", [Validators.required, Validators.minLength(3)]],
        email: ["", [Validators.required, Validators.email]],
        password: ["", [Validators.required, Validators.minLength(6)]],
        confirmPassword: ["", Validators.required],
      },
      {
        validators: this.passwordMatchValidator,
      },
    )
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get("password")
    const confirmPassword = form.get("confirmPassword")
    return password && confirmPassword && password.value === confirmPassword.value ? null : { passwordMismatch: true }
  }

  get f() {
    return this.registerForm.controls
  }

  onSubmit() {
    this.submitted = true
    this.error = ""
    this.success = ""

    if (this.registerForm.invalid) {
      return
    }

    this.loading = true
    const { confirmPassword, ...registerData } = this.registerForm.value

    this.authService.register(registerData).subscribe({
      next: () => {
        this.success = "Registration successful! You can now login."
        this.loading = false
        setTimeout(() => {
          this.router.navigate(["/login"])
        }, 2000)
      },
      error: (error) => {
        this.error = error
        this.loading = false
      },
    })
  }
}
