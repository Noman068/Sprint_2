import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PatientService } from '../../../services/patient.service';
import { 
  PatientDto, 
  CreatePatientRequest, 
  UpdatePatientRequest 
} from '../../../models/patient.models';
import { AlphabetsOnlyDirective } from '../../../directives/alphabets-only.directive';

@Component({
  selector: 'app-patient-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlphabetsOnlyDirective],
  templateUrl: './patient-management.component.html',
  styleUrl: './patient-management.component.scss'
})
export class PatientManagementComponent implements OnInit {
  patients: PatientDto[] = [];
  paginatedPatients: PatientDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

   currentPage = 1;
  pageSize = 6;

  showCreateForm = false;
  showEditForm = false;
  editingPatient: PatientDto | null = null;

  
  createForm: FormGroup;
  editForm: FormGroup;

  constructor(
    private patientService: PatientService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.createForm = this.fb.group({
      Firstname: ['', [Validators.required]],
      Lastname: ['', [Validators.required]],
      Gender: ['', [Validators.required]],
      UserAddress: ['', [Validators.required]],
      Email: ['', [Validators.required, Validators.email]],
      PhoneNo: ['', [Validators.required]],
      EmergencyPhone: ['', [Validators.required]]
    });

    this.editForm = this.fb.group({
      PatientId: [0],
      Firstname: ['', [Validators.required]],
      Lastname: ['', [Validators.required]],
      Gender: ['', [Validators.required]],
      UserAddress: ['', [Validators.required]],
      Email: ['', [Validators.required, Validators.email]],
      PhoneNo: ['', [Validators.required]],
      EmergencyPhone: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadAllPatients();
    
    
    this.patientService.patients$.subscribe(patients => {
      this.patients = patients;
    });
  }

  updatePaginatedPatients(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedPatients = this.patients.slice(startIndex, endIndex);
  }


  changePage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedPatients();
  }

  get totalPages(): number {
    return Math.ceil(this.patients.length / this.pageSize);
  }

  loadAllPatients(): void {
    this.isLoading = true;
    this.errorMessage = '';
    console.log('Loading all patients...'); // Debug log

    this.patientService.getAllPatients().subscribe({
      next: (patients) => {
        this.isLoading = false;
        this.patients = patients;
        this.patientService.setPatients(patients);
        this.updatePaginatedPatients();
        console.log('Patients loaded successfully:', patients); // Debug log
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load patients';
        console.error('Load patients error:', error);
      }
    });
  }

  onCreateSubmit(): void {
    if (this.createForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const createRequest: CreatePatientRequest = this.createForm.value;

      this.patientService.createPatient(createRequest).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.Success) {
            this.successMessage = 'Patient created successfully!';
            this.showCreateForm = false;
            this.createForm.reset();
            this.loadAllPatients();
          } else {
            this.errorMessage = response.Message || 'Failed to create patient';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Failed to create patient';
          console.error('Create patient error:', error);
        }
      });
    } else {
      this.errorMessage = 'Please fill in all fields correctly';
    }
  }

  onEditSubmit(): void {
    if (this.editForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const editRequest: UpdatePatientRequest = this.editForm.value;

      this.patientService.updatePatient(editRequest).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.Success) {
            this.successMessage = 'Patient updated successfully!';
            this.showEditForm = false;
            this.editingPatient = null;
            this.loadAllPatients();
          } else {
            this.errorMessage = response.Message || 'Failed to update patient';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Failed to update patient';
          console.error('Update patient error:', error);
        }
      });
    } else {
      this.errorMessage = 'Please fill in all fields correctly';
    }
  }

  editPatient(patient: PatientDto): void {
    this.editingPatient = patient;
    this.editForm.patchValue({
      PatientId: patient.PatientId,
      Firstname: patient.Firstname,
      Lastname: patient.Lastname,
      Gender: patient.Gender,
      UserAddress: patient.UserAddress,
      Email: patient.Email,
      PhoneNo: patient.PhoneNo,
      EmergencyPhone: patient.EmergencyPhone
    });
    this.showEditForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  deletePatient(patient: PatientDto): void {
    if (!confirm(`Are you sure you want to delete ${patient.Firstname} ${patient.Lastname}?`)) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.patientService.deletePatient(patient.PatientId).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.Success) {
          this.successMessage = 'Patient deleted successfully!';
          this.loadAllPatients();
        } else {
          this.errorMessage = response.Message || 'Failed to delete patient';
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to delete patient';
        console.error('Delete patient error:', error);
      }
    });
  }

  showCreatePatientForm(): void {
    this.showCreateForm = true;
    this.showEditForm = false;
    this.createForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  gotoDashBoard(): void {
    this.router.navigate(['/dashboard']);
  }


  gotoSearchPatient(): void {
    this.router.navigate(['/patient-search']);
  }

  cancelCreate(): void {
    this.showCreateForm = false;
    this.createForm.reset();
  }

  cancelEdit(): void {
    this.showEditForm = false;
    this.editingPatient = null;
  }
}