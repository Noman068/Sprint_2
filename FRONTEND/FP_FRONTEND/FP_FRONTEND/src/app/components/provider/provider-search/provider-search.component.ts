import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ProviderService } from '../../../services/provider.service';
import { ProviderDto, SearchProviderRequest } from '../../../models/provider.models';

@Component({
  selector: 'app-provider-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './provider-search.component.html',
  styleUrl: './provider-search.component.scss'
})
export class ProviderSearchComponent implements OnInit {
  searchForm: FormGroup;
  searchResults: ProviderDto[] = [];
  isLoading = false;
  errorMessage = '';
  hasSearched = false;

  constructor(
    private providerService: ProviderService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.searchForm = this.fb.group({
      FullName: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.providerService.providers$.subscribe(providers => {
      if (this.hasSearched) {
        this.searchResults = providers;
      }
    });
  }

  onSearch(): void {
    if (this.searchForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.hasSearched = true;

      const searchRequest: SearchProviderRequest = this.searchForm.value;

      this.providerService.getAllProviders().subscribe({
        next: (providers) => {
          // simple client-side filter for demo
          const query = searchRequest.FullName.toLowerCase();
          const filtered = providers.filter(p =>
            `${p.FirstName} ${p.LastName}`.toLowerCase().includes(query)
          );

          this.isLoading = false;
          this.searchResults = filtered;
          this.providerService.setProviders(filtered);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Search failed. Please try again.';
          console.error('Search error:', error);
        }
      });
    } else {
      this.errorMessage = 'Please enter a provider name to search';
    }
  }

  goBack(): void {
    this.router.navigate(['/provider-management']);
  }

  clearSearch(): void {
    this.searchForm.reset();
    this.searchResults = [];
    this.errorMessage = '';
    this.hasSearched = false;
  }
}
