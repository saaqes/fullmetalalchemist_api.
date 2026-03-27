import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TmdbService } from '../api/tmdb.service';
import { ShowDetails } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { BadgeComponent } from './ui.component';

@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [CommonModule, BadgeComponent],
  template: `
    <div class="hero" *ngIf="show">
      <div class="hero-backdrop" *ngIf="show.backdrop_path"
        [style.backgroundImage]="'url(' + imgUrl + 'w1280' + show.backdrop_path + ')'">
      </div>
      <div class="hero-content">
        <img *ngIf="show.poster_path"
          [src]="imgUrl + 'w342' + show.poster_path"
          [alt]="show.name" class="poster" />
        <div class="info">
          <p class="label">Serie de animación · TMDB</p>
          <h2 class="title">{{ show.name }}</h2>
          <p class="tagline" *ngIf="show.tagline">{{ show.tagline }}</p>
          <div class="meta">
            <app-badge>⭐ {{ show.vote_average | number:'1.1-1' }}</app-badge>
            <app-badge>{{ show.number_of_seasons }} temporada(s)</app-badge>
            <app-badge>{{ show.number_of_episodes }} episodios</app-badge>
            <app-badge>{{ show.first_air_date | slice:0:4 }}</app-badge>
            <app-badge *ngFor="let g of show.genres">{{ g.name }}</app-badge>
            <app-badge [color]="show.status === 'Ended' ? 'red' : 'green'">
              {{ show.status === 'Ended' ? 'Finalizada' : 'En curso' }}
            </app-badge>
          </div>
          <p class="overview">{{ show.overview }}</p>
        </div>
      </div>
    </div>`,
  styles: [`
    .hero {
      position: relative; border-radius: 6px; overflow: hidden;
      margin-bottom: 1.5rem; border: 1px solid var(--border);
    }
    .hero-backdrop {
      position: absolute; inset: 0;
      background-size: cover; background-position: center top;
      filter: brightness(0.12) saturate(0.5);
    }
    .hero-content {
      position: relative; z-index: 1;
      display: grid; grid-template-columns: auto 1fr;
      gap: 2rem; padding: 2rem; align-items: start;
    }
    .poster {
      width: 150px; border-radius: 3px;
      border: 2px solid var(--border); flex-shrink: 0;
      box-shadow: 0 8px 40px rgba(0,0,0,0.7);
    }
    .label {
      font-family: 'Cinzel', serif; font-size: 0.6rem; letter-spacing: 0.3em;
      color: var(--gold); text-transform: uppercase; margin-bottom: 0.5rem;
    }
    .title {
      font-family: 'Cinzel Decorative', cursive; font-size: clamp(1.4rem, 4vw, 2.4rem);
      color: var(--gold-pale); line-height: 1.15;
      text-shadow: 0 0 40px rgba(212,164,40,0.4); margin-bottom: 0.4rem;
    }
    .tagline { font-size: 0.85rem; color: var(--muted); font-style: italic; margin-bottom: 1rem; }
    .meta { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 1rem; }
    .overview { font-size: 0.85rem; line-height: 1.75; color: var(--muted); max-width: 640px; }
    @media(max-width:600px) {
      .hero-content { grid-template-columns: 1fr; }
      .poster { width: 120px; }
    }
  `]
})
export class HeroBannerComponent implements OnInit {
  show: ShowDetails | null = null;
  imgUrl = environment.tmdbImgUrl;

  constructor(private tmdb: TmdbService) {}

  ngOnInit(): void {
    this.tmdb.getShowDetails().subscribe(data => this.show = data);
  }
}
