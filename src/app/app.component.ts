import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../environments/environment';
import { HeroBannerComponent }  from './components/hero-banner.component';
import { TabInfoComponent }     from './pages/tab-info.component';
import { TabSeasonsComponent }  from './pages/tab-seasons.component';
import { TabCastComponent }     from './pages/tab-cast.component';
import { TabVideosComponent }   from './pages/tab-videos.component';
import { TabKeywordsComponent } from './pages/tab-keywords.component';
import { TabSimilarComponent }  from './pages/tab-similar.component';

interface Tab { id: string; label: string; }

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule, HeroBannerComponent,
    TabInfoComponent, TabSeasonsComponent, TabCastComponent,
    TabVideosComponent, TabKeywordsComponent, TabSimilarComponent,
  ],
  template: `
    <div class="app">
      <div class="bg-radial"></div>

      <header class="header">
        <div class="header-inner">
          <p class="eyebrow">TMDB API Consumer · Proyecto Educativo</p>
          <h1 class="h1">
            Fullmetal Alchemist<br/>
            <span class="h1-red">Brotherhood</span>
          </h1>
          <p class="subtitle">鋼の錬金術師 · Serie ID: {{ showId }}</p>
        </div>
      </header>

      <main class="main">
        <div class="key-warning" *ngIf="keyMissing">
          <strong>⚠ API Key no configurada</strong> — Abre
          <code>src/environments/environment.ts</code> y reemplaza
          <code class="inline">INGRESA_TU_API_KEY_AQUI</code>
          con tu clave de TMDB.
        </div>

        <app-hero-banner *ngIf="!keyMissing" />

        <nav class="nav">
          <button class="nav-btn" *ngFor="let tab of tabs"
            [class.active]="activeTab === tab.id"
            (click)="activeTab = tab.id">
            {{ tab.label }}
          </button>
        </nav>

        <ng-container *ngIf="!keyMissing; else noKey">
          <app-tab-info      *ngIf="activeTab==='info'"     />
          <app-tab-seasons   *ngIf="activeTab==='seasons'"  />
          <app-tab-cast      *ngIf="activeTab==='cast'"     />
          <app-tab-videos    *ngIf="activeTab==='videos'"   />
          <app-tab-keywords  *ngIf="activeTab==='keywords'" />
          <app-tab-similar   *ngIf="activeTab==='similar'"  />
        </ng-container>
        <ng-template #noKey>
          <div class="placeholder">Configura tu API Key en <code>environment.ts</code> para ver el contenido.</div>
        </ng-template>
      </main>

      <footer class="footer">
        Datos provistos por
        <a href="https://www.themoviedb.org" target="_blank" rel="noopener">TMDB API</a>
        · Proyecto educativo
      </footer>
    </div>`,
  styles: [`
    .app {
      min-height: 100vh; background: var(--dark);
      color: var(--text); font-family: 'Lato', serif;
      position: relative; overflow-x: hidden;
    }
    .bg-radial {
      position: fixed; inset: 0; pointer-events: none; z-index: 0;
      background:
        radial-gradient(ellipse 80% 50% at 50% 0%, rgba(58,26,0,0.2) 0%, transparent 70%),
        radial-gradient(ellipse 40% 40% at 10% 90%, rgba(139,26,26,0.15) 0%, transparent 60%),
        radial-gradient(ellipse 40% 40% at 90% 10%, rgba(212,164,40,0.06) 0%, transparent 60%);
    }
    .header {
      position: relative; z-index: 5;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(to bottom, var(--dark2), transparent);
    }
    .header-inner { max-width: 1140px; margin: 0 auto; padding: 2.5rem 1rem 1.5rem; text-align: center; }
    .eyebrow { font-family: 'Cinzel', serif; font-size: 0.62rem; letter-spacing: 0.4em; color: var(--gold); text-transform: uppercase; margin-bottom: 0.6rem; }
    .h1 {
      font-family: 'Cinzel Decorative', cursive;
      font-size: clamp(1.4rem, 5vw, 2.8rem); font-weight: 900;
      color: var(--gold-pale); text-shadow: 0 0 40px rgba(212,164,40,0.5);
      line-height: 1.2; margin: 0;
    }
    .h1-red { color: var(--red-bright); text-shadow: 0 0 30px rgba(192,57,43,0.5); }
    .subtitle { margin-top: 0.5rem; font-family: 'Cinzel', serif; font-size: 0.65rem; letter-spacing: 0.3em; color: var(--muted); }
    .main { position: relative; z-index: 5; max-width: 1140px; margin: 0 auto; padding: 1.5rem 1rem 4rem; }
    .key-warning {
      background: rgba(42,10,10,0.7); border: 1px solid var(--red);
      border-radius: 3px; padding: 1rem 1.2rem; color: #e08080;
      font-size: 0.84rem; line-height: 1.7; margin-bottom: 1.5rem;
    }
    .inline { background: rgba(42,10,10,0.8); padding: 0.1rem 0.4rem; }
    .nav { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 1.2rem; }
    .nav-btn {
      padding: 0.45rem 1rem; background: transparent;
      border: 1px solid var(--border); color: var(--muted);
      font-family: 'Cinzel', serif; font-size: 0.65rem;
      letter-spacing: 0.12em; text-transform: uppercase;
      border-radius: 3px; cursor: pointer; transition: all 0.2s;
    }
    .nav-btn:hover { border-color: var(--gold); color: var(--gold); }
    .nav-btn.active { border-color: var(--gold); background: rgba(212,164,40,0.12); color: var(--gold-pale); }
    .placeholder { background: var(--panel); border: 1px solid var(--border); border-radius: 4px; padding: 1.5rem; color: var(--muted); font-size: 0.88rem; }
    .footer { position: relative; z-index: 5; text-align: center; padding: 1.5rem; font-family: 'Cinzel', serif; font-size: 0.62rem; color: var(--muted); border-top: 1px solid var(--border); letter-spacing: 0.1em; }
  `]
})
export class AppComponent {
  activeTab  = 'info';
  showId     = environment.showId;
  keyMissing = !environment.tmdbApiKey || environment.tmdbApiKey === 'INGRESA_TU_API_KEY_AQUI';

  tabs: Tab[] = [
    { id: 'info',     label: 'Información' },
    { id: 'seasons',  label: 'Temporadas'  },
    { id: 'cast',     label: 'Reparto'     },
    { id: 'videos',   label: 'Videos'      },
    { id: 'keywords', label: 'Keywords'    },
    { id: 'similar',  label: 'Similares'   },
  ];
}
