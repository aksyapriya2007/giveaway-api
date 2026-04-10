import { Component, ChangeDetectorRef } from '@angular/core';
import { Service } from '../../service/service';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

type RegisterStep = 'register' | 'otp' | 'success';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  protected currentStep: RegisterStep = 'register';
  protected errorMessage = '';
  protected successMessage = '';
  protected isSubmitting = false;
  protected isResendingOtp = false;
  protected registeredMobile = '';
  protected registeredPayload: any = null;
  protected isExistingMobileFlow = false;
  protected registeredPassword = '';

  protected readonly registerForm;
  protected readonly otpForm;

  constructor(
    private readonly service: Service,
    private readonly fb: FormBuilder,
    private readonly cdr: ChangeDetectorRef,
    private readonly router: Router,
  ) {
    this.registerForm = this.fb.nonNullable.group({
      name: ['', Validators.required],
      userName: ['', Validators.required],
      mobile: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      confirmPassword: ['', Validators.required],
    });

    this.otpForm = this.fb.nonNullable.group({
      otp: ['', Validators.required],
    });
  }

  protected async onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    const formValue = this.registerForm.getRawValue();

    if (formValue.password !== formValue.confirmPassword) {
      this.errorMessage = 'Password and confirm password must match.';
      return;
    }

    const sanitizedFormValue = {
      name: formValue.name.trim(),
      userName: formValue.userName.trim(),
      mobile: formValue.mobile.replace(/\D/g, '').trim(),
      email: formValue.email.trim().toLowerCase(),
      password: formValue.password,
      confirmPassword: formValue.confirmPassword,
    };

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.isExistingMobileFlow = false;
    let registerPayload: any = null;

    try {
      const publicKeyApiResponse = await firstValueFrom(this.service.getPublicKey());
      const publicKey = this.extractPublicKey(publicKeyApiResponse);

      if (!publicKey) {
        throw new Error('Public key not found.');
      }

      const encryptedPassword = await this.encryptPassword(sanitizedFormValue.password, publicKey);
      const encryptedConfirmPassword = await this.encryptPassword(
        sanitizedFormValue.confirmPassword,
        publicKey,
      );

      registerPayload = {
        name: sanitizedFormValue.name,
        userName: sanitizedFormValue.userName,
        mobile: sanitizedFormValue.mobile,
        email: sanitizedFormValue.email,
        encryptedPassword,
        encryptedConfirmPassword,
      };

      const registerResponse = await firstValueFrom(this.service.register(registerPayload));

      this.registeredPayload = registerPayload;
      this.registeredMobile = registerPayload.mobile;
      this.registeredPassword = sanitizedFormValue.password;
      await this.openOtpStep(
        registerPayload.mobile,
        registerResponse?.message || 'OTP sent successfully.',
      );
    } catch (err: any) {
      const apiMessage =
        typeof err?.error?.message === 'string' ? err.error.message.toLowerCase() : '';

      if (err?.status === 409 && apiMessage.includes('mobile')) {
        this.registeredMobile = sanitizedFormValue.mobile;
        this.registeredPayload = registerPayload;
        this.isExistingMobileFlow = true;
        this.registeredPassword = sanitizedFormValue.password;
        await this.openOtpStep(
          sanitizedFormValue.mobile,
          'Continue with OTP verification.',
        );
      } else {
        this.currentStep = 'register';
        this.errorMessage = this.getApiErrorMessage(err, 'Registration failed. Try again.');
      }
    } finally {
      this.isSubmitting = false;
      this.cdr.detectChanges();
    }
  }

  protected async onVerifyOtp() {
    if (this.otpForm.invalid || !this.registeredMobile) {
      this.otpForm.markAllAsTouched();
      this.errorMessage = 'Enter valid OTP.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const payload: any = {
        mobile: this.registeredMobile,
        otp: this.otpForm.getRawValue().otp.trim(),
        otpType: 'registration',
      };

      if (this.registeredPayload) {
        payload.email = this.registeredPayload.email;
        payload.name = this.registeredPayload.name;
        payload.userName = this.registeredPayload.userName;
        payload.encryptedPassword = this.registeredPayload.encryptedPassword;
      }

      const response = await firstValueFrom(this.service.verifyOtp(payload));

      this.successMessage = response?.message || 'OTP verified successfully.';
      this.currentStep = 'success';
      this.cdr.detectChanges();
      await this.router.navigate(['/auth/login'], {
        state: {
          mobile: this.registeredMobile,
          password: this.registeredPassword,
        },
      });
    } catch (err: any) {
      this.currentStep = 'register';
      this.otpForm.reset({ otp: '' });
      this.errorMessage = this.getApiErrorMessage(err, 'Wrong OTP. Register again.');
    } finally {
      this.isSubmitting = false;
      this.cdr.detectChanges();
    }
  }

  protected async onResendOtp() {
    if (!this.registeredMobile) {
      this.errorMessage = 'Register first.';
      return;
    }

    this.isResendingOtp = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      const response = await firstValueFrom(
        this.service.resendOtp({
          mobile: this.registeredMobile,
          otpType: 'registration',
        }),
      );

      this.successMessage = response?.message || 'OTP resent successfully.';
    } catch (err: any) {
      this.errorMessage = this.getApiErrorMessage(err, 'Resend failed.');
    } finally {
      this.isResendingOtp = false;
      this.cdr.detectChanges();
    }
  }

  protected goBackToRegister() {
    this.currentStep = 'register';
    this.errorMessage = '';
    this.successMessage = '';
    this.isExistingMobileFlow = false;
    this.otpForm.reset({ otp: '' });
    this.cdr.detectChanges();
  }

  private async openOtpStep(mobile: string, message: string) {
    this.currentStep = 'otp';
    this.errorMessage = '';
    this.successMessage = message;
    this.otpForm.reset({ otp: '' });

    try {
      await firstValueFrom(
        this.service.resendOtp({
          mobile,
          otpType: 'registration',
        }),
      );
    } catch (err: any) {
      this.errorMessage = this.getApiErrorMessage(
        err,
        'OTP page opened, but OTP was not sent automatically. Please click Resend OTP.',
      );
    }
  }

  private extractPublicKey(response: any): string | null {
    return response?.publicKey || response?.data?.publicKey || null;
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

  private getApiErrorMessage(err: any, fallback: string): string {
    const apiMessage = err?.error?.message;
    return typeof apiMessage === 'string' ? apiMessage : fallback;
  }
}
