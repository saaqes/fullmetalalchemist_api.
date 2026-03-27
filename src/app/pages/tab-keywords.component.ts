import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../api/tmdb.service';
import { Keyword } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { LoaderComponent, ErrorComponent, EndpointTagComponent } from '../components/ui.component';

@Component({
  selector: 'app-tab-keywords',
  standalone: true,
  imports: [CommonModule, LoaderComponent, ErrorComponent, EndpointTagComponent],
  template: `
    <app-loader *ngIf="loading" />
    <app-error  *ngIf="error" [msg]="error" />
    <div class="panel" *ngIf="!loading && !error">
      <div class="panel-header">
        <span class="panel-title">Keywords / Etiquetas</span>
        <app-endpoint-tag [path]="'/tv/' + showId + '/keywords'" />
      </div>
      <p class="empty" *ngIf="!keywords.length">Sin keywords disponibles.</p>
      <div class="kw-list" *ngIf="keywords.length">
        <span class="kw" *ngFor="let k of keywords">{{ k.name }}</span>
      </div>
    </div>`,
  styles: [`
    .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; animation: fadeUp 0.35s ease; backdrop-filter: blur(4px); }
    .panel-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.2rem; }
    .panel-title { font-family: 'Cinzel', serif; font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); }
    .empty { color: var(--muted); font-size: 0.84rem; }
    .kw-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
    .kw { padding: 0.28rem 0.75rem; border: 1px solid var(--border); border-radius: 20px; font-size: 0.72rem; color: var(--muted); cursor: default; transition: border-color 0.2s, color 0.2s; }
    .kw:hover { border-color: var(--gold); color: var(--gold); }
  `]
})
export class TabKeywordsComponent implements OnInit {
  keywords: Keyword[] = [];
  loading = true; error = '';
  showId = environment.showId;

  constructor(private tmdb: TmdbService) {}

  ngOnInit(): void {
    this.tmdb.getKeywords().subscribe({
      next: d => { this.keywords = d.results ?? d.keywords ?? []; this.loading = false; },
      error: e => { this.error = e.message; this.loading = false; }
    });
  }
}
