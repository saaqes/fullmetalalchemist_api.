import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../api/tmdb.service';
import { Season, SeasonDetails } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { LoaderComponent, ErrorComponent, EndpointTagComponent } from '../components/ui.component';

@Component({
  selector: 'app-tab-seasons',
  standalone: true,
  imports: [CommonModule, LoaderComponent, ErrorComponent, EndpointTagComponent],
  template: `
    <app-loader *ngIf="loading" />
    <app-error  *ngIf="error" [msg]="error" />

    <div class="panel" *ngIf="!loading && !error && !selectedSeason">
      <div class="panel-header">
        <span class="panel-title">Temporadas</span>
        <app-endpoint-tag [path]="'/tv/' + showId" />
      </div>
      <div class="seasons-grid">
        <div class="s-card" *ngFor="let s of seasons" (click)="loadEpisodes(s)">
          <div class="s-img-wrap">
            <img *ngIf="s.poster_path" [src]="imgUrl + 'w185' + s.poster_path" [alt]="s.name" />
            <div class="s-no-img" *ngIf="!s.poster_path">📺</div>
            <div class="s-overlay">Ver episodios →</div>
          </div>
          <div class="s-info">
            <div class="s-name">{{ s.name }}</div>
            <div class="s-meta">{{ s.episode_count }} eps · {{ s.air_date | slice:0:4 }}</div>
          </div>
        </div>
      </div>
      <div class="chart-wrap">
        <div class="chart-title">Episodios por temporada</div>
        <div class="chart-row" *ngFor="let s of seasons">
          <span class="c-lbl">T{{ s.season_number }}</span>
          <div class="c-bg"><div class="c-fill" [style.width.%]="(s.episode_count/maxEps)*100"></div></div>
          <span class="c-num">{{ s.episode_count }}</span>
        </div>
      </div>
    </div>

    <div *ngIf="!loading && !error && selectedSeason">
      <button class="back-btn" (click)="goBack()">← Volver a temporadas</button>
      <app-loader *ngIf="loadingEps" />
      <app-error  *ngIf="epsError" [msg]="epsError" />
      <div class="panel" *ngIf="!loadingEps && !epsError && seasonDetail">
        <div class="panel-header">
          <span class="panel-title">{{ seasonDetail.name }}</span>
          <app-endpoint-tag [path]="'/tv/' + showId + '/season/' + selectedSeason.season_number" />
        </div>
        <div class="ep-item" *ngFor="let ep of seasonDetail.episodes">
          <div class="ep-num">{{ ep.episode_number }}</div>
          <img *ngIf="ep.still_path" [src]="imgUrl + 'w185' + ep.still_path" class="ep-thumb" alt="" loading="lazy" />
          <div class="ep-no-thumb" *ngIf="!ep.still_path"></div>
          <div class="ep-body">
            <div class="ep-title">{{ ep.name }}</div>
            <div class="ep-meta">📅 {{ ep.air_date || '—' }} &nbsp;·&nbsp; ⭐ {{ ep.vote_average | number:'1.1-1' }}</div>
            <div class="ep-over">{{ ep.overview || 'Sin sinopsis.' }}</div>
          </div>
        </div>
      </div>
    </div>`,
  styles: [`
    .panel { background: var(--panel); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; animation: fadeUp 0.35s ease; backdrop-filter: blur(4px); }
    .panel-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.2rem; }
    .panel-title { font-family: 'Cinzel', serif; font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); }
    .seasons-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px,1fr)); gap: 1rem; }
    .s-card { cursor: pointer; border-radius: 3px; overflow: hidden; border: 1px solid var(--border); transition: border-color 0.2s, transform 0.2s; background: rgba(18,13,8,0.8); }
    .s-card:hover { border-color: var(--gold); transform: translateY(-4px); }
    .s-img-wrap { position: relative; }
    .s-img-wrap img { width: 100%; aspect-ratio: 2/3; object-fit: cover; display: block; }
    .s-no-img { aspect-ratio: 2/3; background: var(--dark2); display: flex; align-items: center; justify-content: center; font-size: 2rem; }
    .s-overlay {
      position: absolute; inset: 0; background: rgba(212,164,40,0.88);
      color: var(--dark); font-size: 0.7rem; font-weight: 700; font-family: 'Cinzel', serif;
      letter-spacing: 0.05em; display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: opacity 0.2s;
    }
    .s-card:hover .s-overlay { opacity: 1; }
    .s-info { padding: 0.5rem 0.6rem; }
    .s-name { font-family: 'Cinzel', serif; font-size: 0.68rem; color: var(--gold-pale); }
    .s-meta { font-size: 0.63rem; color: var(--muted); margin-top: 0.2rem; }
    .chart-wrap { margin-top: 2rem; }
    .chart-title { font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.8rem; }
    .chart-row { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 0.35rem; }
    .c-lbl { width: 22px; text-align: right; color: var(--muted); font-size: 0.7rem; flex-shrink: 0; }
    .c-bg { flex: 1; background: var(--dark3); border-radius: 2px; height: 12px; overflow: hidden; }
    .c-fill { height: 100%; background: linear-gradient(90deg, var(--red), var(--gold)); border-radius: 2px; transition: width 1s ease; }
    .c-num { width: 28px; color: var(--gold); font-size: 0.7rem; }
    .back-btn {
      background: transparent; border: 1px solid var(--border); color: var(--muted);
      padding: 0.45rem 1rem; border-radius: 3px; cursor: pointer;
      font-family: 'Cinzel', serif; font-size: 0.7rem; letter-spacing: 0.12em;
      margin-bottom: 1rem; transition: border-color 0.2s, color 0.2s;
    }
    .back-btn:hover { border-color: var(--gold); color: var(--gold); }
    .ep-item { display: grid; grid-template-columns: 24px 90px 1fr; gap: 1rem; align-items: start; padding: 0.9rem 0; border-bottom: 1px solid var(--border2); }
    .ep-num { color: var(--gold); font-family: 'Cinzel', serif; font-size: 0.9rem; text-align: right; padding-top: 2px; }
    .ep-thumb { width: 90px; border-radius: 2px; display: block; }
    .ep-no-thumb { width: 90px; aspect-ratio: 16/9; background: var(--dark3); border-radius: 2px; }
    .ep-title { font-weight: 700; color: var(--text); margin-bottom: 0.2rem; font-size: 0.88rem; }
    .ep-meta { font-size: 0.68rem; color: var(--muted); }
    .ep-over { font-size: 0.78rem; color: var(--muted); line-height: 1.55; margin-top: 0.3rem; }
  `]
})
export class TabSeasonsComponent implements OnInit {
  seasons: Season[] = [];
  seasonDetail: SeasonDetails | null = null;
  selectedSeason: Season | null = null;
  loading = true; loadingEps = false;
  error = ''; epsError = '';
  maxEps = 0;
  showId = environment.showId;
  imgUrl = environment.tmdbImgUrl;

  constructor(private tmdb: TmdbService) {}

  ngOnInit(): void {
    this.tmdb.getShowDetails().subscribe({
      next: d => {
        this.seasons = d.seasons.filter(s => s.season_number > 0);
        this.maxEps  = Math.max(...this.seasons.map(s => s.episode_count ?? 0));
        this.loading = false;
      },
      error: e => { this.error = e.message; this.loading = false; }
    });
  }

  loadEpisodes(season: Season): void {
    this.selectedSeason = season;
    this.loadingEps = true; this.epsError = ''; this.seasonDetail = null;
    this.tmdb.getSeasonEpisodes(season.season_number).subscribe({
      next: d => { this.seasonDetail = d; this.loadingEps = false; },
      error: e => { this.epsError = e.message; this.loadingEps = false; }
    });
  }

  goBack(): void { this.selectedSeason = null; this.seasonDetail = null; }
}
