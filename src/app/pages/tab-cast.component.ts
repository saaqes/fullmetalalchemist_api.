import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../api/tmdb.service';
import { CastMember } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { LoaderComponent, ErrorComponent, EndpointTagComponent } from '../components/ui.component';

const AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='74' height='74'%3E%3Ccircle cx='37' cy='37' r='37' fill='%231a1208'/%3E%3Ctext x='37' y='45' text-anchor='middle' fill='%239a7a55' font-size='24'%3E%F0%9F%91%A4%3C/text%3E%3C/svg%3E";

@Component({
  selector: 'app-tab-cast',
  standalone: true,
  imports: [CommonModule, LoaderComponent, ErrorComponent, EndpointTagComponent],
  template: `
    <app-loader *ngIf="loading" />
    <app-error  *ngIf="error" [msg]="error" />
    <div class="panel" *ngIf="!loading && !error">
      <div class="panel-header">
        <span class="panel-title">Reparto — Top {{ cast.length }}</span>
        <app-endpoint-tag [path]="'/tv/' + showId + '/aggregate_credits'" />
      </div>
      <div class="cast-grid">
        <div class="cast-card" *ngFor="let p of cast">
          <img [src]="p.profile_path ? (imgUrl + 'w185' + p.profile_path) : avatar"
               [alt]="p.name" class="cast-img" loading="lazy" />
          <div class="cast-name">{{ p.name }}</div>
          <div class="cast-char">{{ getChar(p) }}</div>
        </div>
      </div>
    </div>`,
  styles: [`
    .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; animation: fadeUp 0.35s ease; backdrop-filter: blur(4px); }
    .panel-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.2rem; }
    .panel-title { font-family: 'Cinzel', serif; font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); }
    .cast-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(88px,1fr)); gap: 1.2rem; }
    .cast-card { text-align: center; }
    .cast-img { width: 72px; height: 72px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border); display: block; margin: 0 auto 0.5rem; transition: border-color 0.2s, box-shadow 0.2s; }
    .cast-card:hover .cast-img { border-color: var(--gold); box-shadow: 0 0 16px rgba(212,164,40,0.2); }
    .cast-name { color: var(--text); font-size: 0.74rem; font-weight: 700; line-height: 1.3; }
    .cast-char { color: var(--muted); font-size: 0.66rem; margin-top: 0.15rem; }
  `]
})
export class TabCastComponent implements OnInit {
  cast: CastMember[] = [];
  loading = true; error = '';
  showId = environment.showId;
  imgUrl = environment.tmdbImgUrl;
  avatar = AVATAR;

  constructor(private tmdb: TmdbService) {}

  ngOnInit(): void {
    this.tmdb.getCredits().subscribe({
      next: d => { this.cast = d.cast.slice(0, 32); this.loading = false; },
      error: e => { this.error = e.message; this.loading = false; }
    });
  }

  getChar(p: CastMember): string {
    return p.roles?.map(r => r.character).join(', ') || '—';
  }
}
