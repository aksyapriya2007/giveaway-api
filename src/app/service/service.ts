import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Service {
  giveAway = 'https://giveaway-api-production-edb6.up.railway.app';
  publicApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/auth/public-key';
  registerApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/auth/register';
  verifyOtpApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/auth/verify-otp';
  resendOtpApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/auth/resend-otp';
  loginApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/auth/login';
  createApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/items/create';
  configAllApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/config/all';
  myListingsApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/items/my-listings';
  uploadItemImageApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/items/upload-image';
  myRequestsApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/requests/my-requests';
  inboxApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/requests/inbox';
  notificationsApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/notifications/list';
  dashboardApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/items/my-listings';
  profileApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/auth/me';
  donateApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/donations/amounts';
  detailApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/items/detail'
  nearbyItemsApiUrl = 'https://giveaway-api-production-edb6.up.railway.app/v1/items/nearby';

  constructor(private http: HttpClient) { }

  getGiveAway(): Observable<any> {
    const headers = new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
    });
    return this.http.get(this.giveAway, { headers });
  }

  getPublicKey(): Observable<any> {
    const headers = new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
    });
    return this.http.get(this.publicApiUrl, { headers });
  }

  register(payload: any): Observable<any> {
    const headers = new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
      'Content-Type': 'application/json',
    });
    return this.http.post(this.registerApiUrl, payload, { headers });
  }

  verifyOtp(payload: any): Observable<any> {
    const headers = new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
      'Content-Type': 'application/json',
    });
    return this.http.post(this.verifyOtpApiUrl, payload, { headers });
  }

  resendOtp(payload: any): Observable<any> {
    const headers = new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
      'Content-Type': 'application/json',
    });
    return this.http.post(this.resendOtpApiUrl, payload, { headers });
  }

  login(payload: any): Observable<any> {
    const headers = new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
      'Content-Type': 'application/json',
    });
    return this.http.post(this.loginApiUrl, payload, { headers });
  }

  private getAuthHeaders(): HttpHeaders {
    let token = '';
    try {
      token = localStorage.getItem('authToken') || '';
    } catch (e) { }

    return new HttpHeaders({
      'x-app-key': 'GA-PROD-APP-KEY-2026',
      'Authorization': `Bearer ${token}`
    });
  }

  getMyListings(): Observable<any> {
    return this.http.get(this.myListingsApiUrl, { headers: this.getAuthHeaders() });
  }

  getMyRequests(): Observable<any> {
    return this.http.get(this.myRequestsApiUrl, { headers: this.getAuthHeaders() });
  }

  getInbox(): Observable<any> {
    return this.http.get(this.inboxApiUrl, { headers: this.getAuthHeaders() });
  }

  getNotifications(): Observable<any> {
    return this.http.get(this.notificationsApiUrl, { headers: this.getAuthHeaders() });
  }

  getConfigAll(): Observable<any> {
    return this.http.get(this.configAllApiUrl, { headers: this.getAuthHeaders() });
  }

  createItem(payload: any): Observable<any> {
    const authHeaders = this.getAuthHeaders().set('Content-Type', 'application/json');
    return this.http.post(this.createApiUrl, payload, { headers: authHeaders });
  }

  uploadImage(formData: FormData): Observable<any> {
    return this.http.post(this.uploadItemImageApiUrl, formData, { headers: this.getAuthHeaders() });
  }

  getDashboardStats(): Observable<any> {
    return this.http.get(this.dashboardApiUrl, { headers: this.getAuthHeaders() });
  }

  getBrowseItems(lat: number = 28.7041, lng: number = 77.1025): Observable<any> {
    return this.http.get(`${this.nearbyItemsApiUrl}?lat=${lat}&lng=${lng}`, { headers: this.getAuthHeaders() });
  }

  getProfile(): Observable<any> {
    return this.http.get(this.profileApiUrl, { headers: this.getAuthHeaders() });
  }

  getDonateInfo(): Observable<any> {
    return this.http.get(this.donateApiUrl, { headers: this.getAuthHeaders() });
  }

  getItemDetail(id: string): Observable<any> {
    return this.http.get(`${this.detailApiUrl}?itemId=${id}`, { headers: this.getAuthHeaders() });
  }
}
