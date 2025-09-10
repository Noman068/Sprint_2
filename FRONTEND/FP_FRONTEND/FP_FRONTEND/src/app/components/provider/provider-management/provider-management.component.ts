import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProviderService } from '../../../services/provider.service';
import { 
  ProviderDto, 
  CreateProviderRequest, 
  UpdateProviderRequest 
} from '../../../models/provider.models';
import { AlphabetsOnlyDirective } from '../../../directives/alphabets-only.directive';

@Component({
  selector: 'app-provider-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlphabetsOnlyDirective],
  templateUrl: './provider-management.component.html',
  styleUrl: './provider-management.component.scss'
})
export class ProviderManagementComponent implements OnInit {
  providers: ProviderDto[] = [];
  paginatedProviders: ProviderDto[] = [];
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  currentPage = 1;
  pageSize = 6;

  showCreateForm = false;
  showEditForm = false;
  editingProvider: ProviderDto | null = null;

  createForm: FormGroup;
  editForm: FormGroup;

  constructor(
    private providerService: ProviderService,
    private fb: FormBuilder
  ) {
    this.createForm = this.fb.group({
      FirstName: ['', [Validators.required]],
      LastName: ['', [Validators.required]],
      Email: ['', [Validators.required, Validators.email]],
      Phone: ['', [Validators.required]],
      EmergencyPhone: ['', [Validators.required]]
    });

    this.editForm = this.fb.group({
      ProviderId: [0],
      FirstName: ['', [Validators.required]],
      LastName: ['', [Validators.required]],
      Email: ['', [Validators.required, Validators.email]],
      Phone: ['', [Validators.required]],
      EmergencyPhone: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadAllProviders();

    this.providerService.providers$.subscribe(providers => {
      this.providers = providers;
    });
  }

  updatePaginatedProviders(): void {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedProviders = this.providers.slice(startIndex, endIndex);
  }

  changePage(page: number): void {
    this.currentPage = page;
    this.updatePaginatedProviders();
  }

  get totalPages(): number {
    return Math.ceil(this.providers.length / this.pageSize);
  }

  loadAllProviders(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.providerService.getAllProviders().subscribe({
      next: (providers) => {
        this.isLoading = false;
        this.providers = providers;
        this.providerService.setProviders(providers);
        this.updatePaginatedProviders();
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to load providers';
        console.error('Load providers error:', error);
      }
    });
  }

  onCreateSubmit(): void {
    if (this.createForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';

      const createRequest: CreateProviderRequest = this.createForm.value;

      this.providerService.createProvider(createRequest).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.Success) {
            this.successMessage = 'Provider created successfully!';
            this.showCreateForm = false;
            this.createForm.reset();
            this.loadAllProviders();
          } else {
            this.errorMessage = response.Message || 'Failed to create provider';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Failed to create provider';
          console.error('Create provider error:', error);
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

      const editRequest: UpdateProviderRequest = this.editForm.value;

      this.providerService.updateProvider(editRequest).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response.Success) {
            this.successMessage = 'Provider updated successfully!';
            this.showEditForm = false;
            this.editingProvider = null;
            this.loadAllProviders();
          } else {
            this.errorMessage = response.Message || 'Failed to update provider';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Failed to update provider';
          console.error('Update provider error:', error);
        }
      });
    } else {
      this.errorMessage = 'Please fill in all fields correctly';
    }
  }

  editProvider(provider: ProviderDto): void {
    this.editingProvider = provider;
    this.editForm.patchValue(provider);
    this.showEditForm = true;
    this.errorMessage = '';
    this.successMessage = '';
  }

  deleteProvider(provider: ProviderDto): void {
    if (!confirm(`Are you sure you want to delete ${provider.FirstName} ${provider.LastName}?`)) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.providerService.deleteProvider(provider.ProviderId).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.Success) {
          this.successMessage = 'Provider deleted successfully!';
          this.loadAllProviders();
        } else {
          this.errorMessage = response.Message || 'Failed to delete provider';
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.errorMessage = 'Failed to delete provider';
        console.error('Delete provider error:', error);
      }
    });
  }

  showCreateProviderForm(): void {
    this.showCreateForm = true;
    this.showEditForm = false;
    this.createForm.reset();
    this.errorMessage = '';
    this.successMessage = '';
  }

  cancelCreate(): void {
    this.showCreateForm = false;
    this.createForm.reset();
  }

  cancelEdit(): void {
    this.showEditForm = false;
    this.editingProvider = null;
  }
}
