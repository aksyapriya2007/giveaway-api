import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Service } from '../../service/service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

               protected errorMessage = '';
  protected successMessage = '';
  protected isSubmitting = false;
  protected readonly loginForm;

  constructor(
    private readonly service: Service,
    private readonly fb: FormBuilder,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef,
  ) {
    const navigationState = this.router.getCurrentNavigation()?.extras.state ?? history.state;

    this.loginForm = this.fb.nonNullable.group({
      mobile: [navigationState?.mobile ?? '', Validators.required],
      password: [navigationState?.password ?? '', [Validators.required, Validators.minLength(8)]],
    });
  }

  protected async onLogin() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.errorMessage = 'Enter valid mobile number and password.';
      return;
    }

    const formValue = this.loginForm.getRawValue();
    const sanitizedMobile = formValue.mobile.replace(/\D/g, '').trim();

    if (sanitizedMobile.length !== 10) {
      this.errorMessage = 'Mobile number must be exactly 10 digits.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const publicKeyApiResponse = await firstValueFrom<any>(this.service.getPublicKey());
      const publicKey =
        publicKeyApiResponse?.publicKey || publicKeyApiResponse?.data?.publicKey || null;

      if (!publicKey) {
        throw new Error('Public key not found.');
      }

      const encryptedPassword = await this.encryptPassword(formValue.password, publicKey);
      const response = await firstValueFrom<any>(
        this.service.login({
          mobile: sanitizedMobile,
          encryptedPassword,
        }),
      );

      this.successMessage = response?.message || 'Login successful.';
      
      const token = response?.token || response?.data?.token || 'authenticated';
      localStorage.setItem('authToken', token);
      
      this.router.navigate(['/dynamic/dashboard']);
    } catch (err: any) {
      this.errorMessage = err?.error?.message || 'Login failed.';
    } finally {
      this.isSubmitting = false;
      this.cdr.detectChanges();
    }
  }

  private async encryptPassword(password: string, pemKey: string): Promise<string> {
    const cleanPem = pemKey
      .replace('-----BEGIN PUBLIC KEY-----', '')
      .replace('-----END PUBLIC KEY-----', '')
      .replace(/\s/g, '');

    const binaryDer = Uint8Array.from(atob(cleanPem), (char) => char.charCodeAt(0));
    const cryptoKey = await crypto.subtle.importKey(
      'spki',
      binaryDer.buffer,
      { name: 'RSA-OAEP', hash: 'SHA-256' },
      false,
      ['encrypt'],
    );

    const encrypted = await crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      cryptoKey,
      new TextEncoder().encode(password),
    );

    return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  }
}
