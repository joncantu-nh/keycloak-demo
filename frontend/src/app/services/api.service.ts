import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";

@Injectable({ providedIn: "root" })
export class ApiService {
  private readonly baseUrl = "http://localhost:8081/api";
  constructor(private readonly http: HttpClient) {}
  publicMessage(): Observable<object> {
    return this.http.get(`${this.baseUrl}/public`);
  }
  profile(): Observable<object> {
    return this.http.get(`${this.baseUrl}/profile`);
  }
  analyst(): Observable<object> {
    return this.http.get(`${this.baseUrl}/analyst`);
  }
  admin(): Observable<object> {
    return this.http.get(`${this.baseUrl}/admin`);
  }
}
