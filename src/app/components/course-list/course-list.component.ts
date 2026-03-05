import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { CourseService } from '../../services/course.service';
import { Course } from '../../models/course.model';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './course-list.component.html',
  styleUrl: './course-list.component.css'
})
export class CourseListComponent implements OnInit {
  private readonly courseService = inject(CourseService);

  // Signals for state management
  courses = signal<Course[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  isConnected = signal<boolean>(true);

  // Computed signal for network status badge
  networkStatus = computed(() => this.isConnected() ? 'Connected' : 'Disconnected');
  networkStatusClass = computed(() =>
    this.isConnected()
      ? 'bg-green-500 text-white'
      : 'bg-red-500 text-white'
  );

  ngOnInit(): void {
    this.loadCourses();
  }

  loadCourses(): void {
    this.loading.set(true);
    this.error.set(null);

    this.courseService.getCourses().subscribe({
      next: (data) => {
        this.courses.set(data);
        this.loading.set(false);
        this.isConnected.set(true);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set('Failed to load courses. Please try again later.');
        this.loading.set(false);
        this.isConnected.set(false);
        console.error('Error loading courses:', err);
      }
    });
  }

  retry(): void {
    this.loadCourses();
  }
}
