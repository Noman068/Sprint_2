import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PatientService } from '../../../services/patient.service';
import { PatientDto, SearchPatientRequest } from '../../../models/patient.models';

@Component({
  selector: 'app-patient-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './patient-search.component.html',
  styleUrl: './patient-search.component.scss'
})
export class PatientSearchComponent implements OnInit {
  searchForm: FormGroup;
  searchResults: PatientDto[] = [];
  isLoading = false;
  errorMessage = '';
  hasSearched = false;

  constructor(
    private patientService: PatientService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.searchForm = this.fb.group({
      FullName: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    // Subscribe to patients observable to get updates
    this.patientService.patients$.subscribe(patients => {
      if (this.hasSearched) {
        this.searchResults = patients;
      }
    });
  }

  onSearch(): void {
    if (this.searchForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.hasSearched = true;

      const searchRequest: SearchPatientRequest = this.searchForm.value;

      this.patientService.searchPatient(searchRequest).subscribe({
        next: (patients) => {
          this.isLoading = false;
          this.searchResults = patients;
          this.patientService.setPatients(patients);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Search failed. Please try again.';
          console.error('Search error:', error);
        }
      });
    } else {
      this.errorMessage = 'Please enter a patient name to search';
    }
  }

  goBack(): void {
    this.router.navigate(['/patient-management']);
  }

  clearSearch(): void {
    this.searchForm.reset();
    this.searchResults = [];
    this.errorMessage = '';
    this.hasSearched = false;
  }
}