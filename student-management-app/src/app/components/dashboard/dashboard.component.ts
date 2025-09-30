import { Component, type OnInit, inject } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms"
import { Router } from "@angular/router"
import { AuthService } from "../../services/auth.service"
import { StudentService } from "../../services/student.service"
import type { User, Student } from "../../models/auth.model"

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./dashboard.component.html",
  styleUrls: ["./dashboard.component.css"],
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService)
  private studentService = inject(StudentService)
  private router = inject(Router)

  currentUser: User | null = null
  students: Student[] = []
  loading = false
  error = ""
  showAddForm = false
  editingStudent: Student | null = null

  newStudent: Student = {
    name: "",
    email: "",
    course: "",
  }

  ngOnInit() {
    this.currentUser = this.authService.currentUserValue
    this.loadStudents()
  }

  loadStudents() {
    this.loading = true
    this.studentService.getAllStudents().subscribe({
      next: (students) => {
        this.students = students
        this.loading = false
      },
      error: (error) => {
        this.error = "Failed to load students"
        this.loading = false
      },
    })
  }

  addStudent() {
    this.studentService.addStudent(this.newStudent).subscribe({
      next: () => {
        this.loadStudents()
        this.resetForm()
      },
      error: (error) => {
        this.error = "Failed to add student"
      },
    })
  }

  editStudent(student: Student) {
    this.editingStudent = { ...student }
    this.showAddForm = true
    this.newStudent = { ...student }
  }

  updateStudent() {
    if (this.editingStudent) {
      this.studentService.updateStudent(this.newStudent).subscribe({
        next: () => {
          this.loadStudents()
          this.resetForm()
        },
        error: (error) => {
          this.error = "Failed to update student"
        },
      })
    }
  }

  deleteStudent(id: string) {
    if (confirm("Are you sure you want to delete this student?")) {
      this.studentService.deleteStudent(id).subscribe({
        next: () => {
          this.loadStudents()
        },
        error: (error) => {
          this.error = "Failed to delete student"
        },
      })
    }
  }

  resetForm() {
    this.newStudent = { name: "", email: "", course: "" }
    this.editingStudent = null
    this.showAddForm = false
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(["/login"])
      },
      error: () => {
        this.router.navigate(["/login"])
      },
    })
  }
}
