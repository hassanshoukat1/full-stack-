import { Injectable, inject } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import type { Observable } from "rxjs"
import { environment } from "../../environments/environment"
import type { Student } from "../models/auth.model"

@Injectable({
  providedIn: "root",
})
export class StudentService {
  private http = inject(HttpClient)
  private apiUrl = `${environment.apiUrl}/students`

  getAllStudents(): Observable<Student[]> {
    return this.http.get<Student[]>(`${this.apiUrl}/all`)
  }

  addStudent(student: Student): Observable<Student> {
    return this.http.post<Student>(`${this.apiUrl}/add`, student)
  }

  updateStudent(student: Student): Observable<Student> {
    return this.http.put<Student>(`${this.apiUrl}/update`, student)
  }

  deleteStudent(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete/${id}`)
  }
}
