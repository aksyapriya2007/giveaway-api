import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Service } from '../../service/service';

@Component({
  selector: 'app-post-item',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './post-item.html',
  styleUrl: './post-item.css',
})
export class PostItem implements OnInit {
  postItemForm: FormGroup;
  categories: any[] = [];
  conditions: any[] = [];
  cities: any[] = [];

  uploadedImages: any[] = [];
  isSubmitting = false;
  successMessage = '';
  errorMessage = '';

  constructor(private fb: FormBuilder, private service: Service) {
    this.postItemForm = this.fb.group({
      title: ['', Validators.required],
      description: [''],
      categoryId: ['', Validators.required],
      conditionId: ['', Validators.required],
      cityId: ['', Validators.required],
      address: ['Bazaar Road, CMWSSB Division 93, Ward 93, அம்பத்தூர், Chennai, Ambattur, திருவள்ளூர் மாவட்டம், Tamil Nadu, 600101, India', Validators.required]
    });
  }

  ngOnInit() {
    this.service.getConfigAll().subscribe({
      next: (res) => {
        const data = res?.data || res;
        this.categories = data?.categories || [];
        this.conditions = data?.conditions || [];
        this.cities = data?.cities || [];
        
        // Auto-handle missing dropdown configurations cleanly so the user isn't trapped
        if (this.cities.length === 1) {
          const cityVal = this.cities[0]?._id || this.cities[0]?.id || this.cities[0]?.name || this.cities[0];
          this.postItemForm.patchValue({ cityId: cityVal });
        } else if (this.cities.length === 0) {
          this.postItemForm.get('cityId')?.clearValidators();
          this.postItemForm.get('cityId')?.updateValueAndValidity();
        }

        if (this.categories.length === 0) {
          this.postItemForm.get('categoryId')?.clearValidators();
          this.postItemForm.get('categoryId')?.updateValueAndValidity();
        }

        if (this.conditions.length === 0) {
          this.postItemForm.get('conditionId')?.clearValidators();
          this.postItemForm.get('conditionId')?.updateValueAndValidity();
        }
      },
      error: () => {
        this.errorMessage = 'Failed to load configuration. Please refresh the page.';
      }
    });
  }

  onFileSelected(event: any) {
    if (this.uploadedImages.length >= 3) {
      this.errorMessage = 'You can only upload a maximum of 3 images.';
      return;
    }

    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'File is larger than 5MB.';
      return;
    }

    this.errorMessage = '';
    const formData = new FormData();
    formData.append('image', file);

    this.service.uploadImage(formData).subscribe({
      next: (res) => {
        let imgRef = res?.data?.url || res?.url || res?.data?.imageUrl || res?.imageUrl;
        if (!imgRef && typeof res?.data === 'string') imgRef = res.data;
        if (!imgRef && typeof res === 'string') imgRef = res;
        
        this.uploadedImages.push(imgRef || null);
      },
      error: () => {
        this.errorMessage = 'Image upload failed. Please try again.';
      }
    });
  }

  removeImage(index: number) {
    this.uploadedImages.splice(index, 1);
  }

  onSubmit() {
    if (this.postItemForm.invalid) {
      this.postItemForm.markAllAsTouched();
      return;
    }

    if (this.uploadedImages.length === 0) {
      this.errorMessage = 'Please upload at least 1 photo.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const payload = {
      ...this.postItemForm.value,
      images: this.uploadedImages,
      latitude: 13.0827,
      longitude: 80.2707
    };
    
    // Safely remove payload keys if no options are retrieved from API
    if (this.cities.length === 0 && !payload.cityId) delete payload.cityId;
    if (this.categories.length === 0 && !payload.categoryId) delete payload.categoryId;
    if (this.conditions.length === 0 && !payload.conditionId) delete payload.conditionId;

    this.service.createItem(payload).subscribe({
      next: (res) => {
        this.successMessage = res?.message || 'Item posted successfully!';
        this.isSubmitting = false;
        this.postItemForm.reset();
        this.uploadedImages = [];
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to post item. Please try again.';
        this.isSubmitting = false;
      }
    });
  }
}
