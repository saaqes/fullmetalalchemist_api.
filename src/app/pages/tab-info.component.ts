import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../api/tmdb.service';
import { ShowDetails } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { LoaderComponent, ErrorComponent, EndpointTagComponent } from '../components/ui.component';

@Component({
  selector: 'app-tab-info',
  standalone: true,
  imports: [CommonModule, LoaderComponent, ErrorComponent, EndpointTagComponent],
  template: `
    <app-loader *ngIf="loading" />
    <app-error  *ngIf="error" [msg]="error" />
    <div class="panel" *ngIf="show && !loading">
      <div class="panel-header">
        <span class="panel-title">Información General</span>
        <app-endpoint-tag [path]="'/tv/' + showId" />
      </div>
      <div class="stats-grid">
        <div class="stat" *ngFor="let s of stats">
          <div class="stat-val">{{ s.val }}</div>
          <div class="stat-lbl">{{ s.label }}</div>
        </div>
      </div>
      <div class="divider"></div>
      <table class="tbl">
        <tbody>
          <tr *ngFor="let r of rows">
            <td class="tbl-key">{{ r.label }}</td>
            <td class="tbl-val">{{ r.value || '—' }}</td>
          </tr>
        </tbody>
      </table>
    </div>`,
  styles: [`
    .panel {
      background: var(--panel); border: 1px solid var(--border);
      border-radius: 4px; padding: 1.5rem; animation: fadeUp 0.35s ease;
      backdrop-filter: blur(4px);
    }
    .panel-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.2rem; }
    .panel-title { font-family: 'Cinzel', serif; font-size: 0.8rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px,1fr)); gap: 0.8rem; margin-bottom: 1.5rem; }
    .stat {
      background: rgba(10,8,6,0.7); border: 1px solid var(--border);
      border-radius: 3px; padding: 1rem; text-align: center;
      transition: border-color 0.2s;
    }
    .stat:hover { border-color: var(--gold); }
    .stat-val { font-family: 'Cinzel', serif; font-size: 1.9rem; color: var(--gold-pale); line-height: 1; }
    .stat-lbl { font-size: 0.6rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--muted); margin-top: 0.3rem; }
    .divider { height: 1px; background: var(--border); margin: 1.2rem 0; }
    .tbl { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
    .tbl-key { padding: 0.55rem 0.4rem; width: 36%; color: var(--muted); font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.06em; text-transform: uppercase; border-bottom: 1px solid var(--border2); }
    .tbl-val { padding: 0.55rem 0.4rem; color: var(--text); border-bottom: 1px solid var(--border2); }
  `]
})
export class TabInfoComponent implements OnInit {
  show: ShowDetails | null = null;
  loading = true; error = '';
  showId = environment.showId;
  stats: { val: string; label: string }[] = [];
  rows:  { label: string; value: string }[] = [];

  constructor(private tmdb: TmdbService) {}

  ngOnInit(): void {
    this.tmdb.getShowDetails().subscribe({
      next: d => {
        this.show = d;
        this.stats = [
          { val: d.vote_average.toFixed(1), label: 'Puntuación' },
          { val: d.vote_count.toLocaleString(), label: 'Votos' },
          { val: String(d.number_of_seasons), label: 'Temporadas' },
          { val: String(d.number_of_episodes), label: 'Episodios' },
          { val: (d.episode_run_time[0] ?? 24) + 'min', label: 'Duración' },
          { val: d.popularity.toFixed(0), label: 'Popularidad' },
        ];
        this.rows = [
          { label: 'Título original',  value: d.original_name },
          { label: 'Idioma original',  value: d.original_language?.toUpperCase() },
          { label: 'Idiomas',          value: d.spoken_languages.map(l => l.name).join(', ') },
          { label: 'Primer episodio',  value: d.first_air_date },
          { label: 'Último episodio',  value: d.last_air_date },
          { label: 'Estado',           value: d.status },
          { label: 'Tipo',             value: d.type },
          { label: 'Productoras',      value: d.production_companies.map(c => c.name).join(', ') },
          { label: 'Géneros',          value: d.genres.map(g => g.name).join(', ') },
        ];
        this.loading = false;
      },
      error: e => { this.error = e.message; this.loading = false; }
    });
  }
}
