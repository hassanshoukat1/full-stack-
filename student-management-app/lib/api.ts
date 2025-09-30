import type { Student } from "./types"
import { authService } from "./auth"

const API_BASE_URL = "http://localhost:8080/api"

async function apiRequest(url: string, options: RequestInit = {}): Promise<Response> {
  const token = authService.getToken()

  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  }

  let response = await fetch(`${API_BASE_URL}${url}`, config)

  // Handle token refresh on 401
  if (response.status === 401 && token) {
    try {
      await authService.refreshToken()
      const newToken = authService.getToken()

      if (newToken) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${newToken}`,
        }
        response = await fetch(`${API_BASE_URL}${url}`, config)
      }
    } catch (error) {
      authService.logout()
      window.location.href = "/login"
      throw error
    }
  }

  return response
}

export class StudentService {
  async getAllStudents(): Promise<Student[]> {
    const response = await apiRequest("/students/all")
    if (!response.ok) {
      throw new Error("Failed to fetch students")
    }
    return response.json()
  }

  async addStudent(student: Student): Promise<Student> {
    const response = await apiRequest("/students/add", {
      method: "POST",
      body: JSON.stringify(student),
    })
    if (!response.ok) {
      throw new Error("Failed to add student")
    }
    return response.json()
  }

  async updateStudent(student: Student): Promise<Student> {
    const response = await apiRequest("/students/update", {
      method: "PUT",
      body: JSON.stringify(student),
    })
    if (!response.ok) {
      throw new Error("Failed to update student")
    }
    return response.json()
  }

  async deleteStudent(id: string): Promise<void> {
    const response = await apiRequest(`/students/delete/${id}`, {
      method: "DELETE",
    })
    if (!response.ok) {
      throw new Error("Failed to delete student")
    }
  }
}

export const studentService = new StudentService()
