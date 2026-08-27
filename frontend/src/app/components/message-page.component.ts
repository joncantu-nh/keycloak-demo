import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../services/api.service';

@Component({
  standalone: true,
  selector: 'app-message-page',
  template: `<section class="card"><h2>{{ title }}</h2><pre>{{ result() }}</pre></section>`
})
export class MessagePageComponent implements OnInit {
  title = '';
  readonly result = signal('Loading...');
  constructor(private readonly route: ActivatedRoute, private readonly api: ApiService) {}
  ngOnInit(): void {
    this.title = this.route.snapshot.data['title'] ?? '';
    const endpoint = this.route.snapshot.data['endpoint'];
    if (endpoint === 'forbidden') { this.result.set('Your token does not contain the required realm role.'); return; }
    const call = endpoint === 'admin' ? this.api.admin() : endpoint === 'analyst' ? this.api.analyst() : this.api.profile();
    call.subscribe({ next: value => this.result.set(JSON.stringify(value, null, 2)), error: error => this.result.set(`HTTP ${error.status}: ${error.message}`) });
  }
}
