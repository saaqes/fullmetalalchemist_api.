import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin } from 'rxjs';
import { TmdbService } from '../api/tmdb.service';
import { TvShow } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { LoaderComponent, ErrorComponent, EndpointTagComponent } from '../components/ui.component';

@Component({
  selector: 'app-tab-similar',
  standalone: true,
  imports: [CommonModule, LoaderComponent, ErrorComponent, EndpointTagComponent],
  template: `
    <app-loader *ngIf="loading" />
    <app-error  *ngIf="error" [msg]="error" />
    <div class="panel" *ngIf="!loading && !error">
      <div class="panel-title-top">Series Relacionadas</div>
      <div class="section">
        <div class="sec-head">
          <span class="sec-label">Recomendaciones</span>
          <app-endpoint-tag [path]="'/tv/' + showId + '/recommendations'" />
        </div>
        <div class="rec-grid">
          <div class="rec-card" *ngFor="let s of recommendations">
            <img *ngIf="s.poster_path" [src]="imgUrl + 'w185' + s.poster_path" [alt]="s.name" class="rec-poster" loading="lazy" />
            <div class="rec-no-poster" *ngIf="!s.poster_path">📺</div>
            <div class="rec-name">{{ s.name }}</div>
            <div class="rec-rating">⭐ {{ s.vote_average | number:'1.1-1' }}</div>
          </div>
        </div>
      </div>
      <div class="divider"></div>
      <div class="section">
        <div class="sec-head">
          <span class="sec-label">Similares</span>
          <app-endpoint-tag [path]="'/tv/' + showId + '/similar'" />
        </div>
        <div class="rec-grid">
          <div class="rec-card" *ngFor="let s of similar">
            <img *ngIf="s.poster_path" [src]="imgUrl + 'w185' + s.poster_path" [alt]="s.name" class="rec-poster" loading="lazy" />
            <div class="rec-no-poster" *ngIf="!s.poster_path">📺</div>
            <div class="rec-name">{{ s.name }}</div>
            <div class="rec-rating">⭐ {{ s.vote_average | number:'1.1-1' }}</div>
          </div>
        </div>
      </div>
    </div>`,
  styles: [`
    .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; animation: fadeUp 0.35s ease; backdrop-filter: blur(4px); }
    .panel-title-top { font-family: 'Cinzel', serif; font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); margin-bottom: 1.2rem; }
    .section { }
    .sec-head { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 0.8rem; }
    .sec-label { font-family: 'Cinzel', serif; font-size: 0.7rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--muted); }
    .divider { height: 1px; background: var(--border); margin: 1.5rem 0; }
    .rec-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(105px,1fr)); gap: 0.8rem; }
    .rec-card { cursor: default; transition: transform 0.2s; }
    .rec-card:hover { transform: translateY(-4px); }
    .rec-poster { width: 100%; aspect-ratio: 2/3; object-fit: cover; border-radius: 3px; border: 1px solid var(--border); display: block; transition: border-color 0.2s; }
    .rec-card:hover .rec-poster { border-color: var(--gold); }
    .rec-no-poster { aspect-ratio: 2/3; background: var(--dark3); border-radius: 3px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .rec-name { font-size: 0.7rem; color: var(--text); margin-top: 0.35rem; line-height: 1.3; font-weight: 500; }
    .rec-rating { font-size: 0.64rem; color: var(--gold); margin-top: 0.1rem; }
  `]
})
export class TabSimilarComponent implements OnInit {
  recommendations: TvShow[] = [];
  similar: TvShow[] = [];
  loading = true; error = '';
  showId = environment.showId;
  imgUrl = environment.tmdbImgUrl;

  constructor(private tmdb: TmdbService) {}

  ngOnInit(): void {
    forkJoin({ rec: this.tmdb.getRecommendations(), sim: this.tmdb.getSimilar() }).subscribe({
      next: ({ rec, sim }) => {
        this.recommendations = rec.results.slice(0, 12);
        this.similar         = sim.results.slice(0, 12);
        this.loading         = false;
      },
      error: e => { this.error = e.message; this.loading = false; }
    });
  }
}
