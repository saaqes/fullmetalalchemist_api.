import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { TmdbService } from '../api/tmdb.service';
import { Video } from '../api/tmdb.models';
import { environment } from '../../environments/environment';
import { LoaderComponent, ErrorComponent, EndpointTagComponent } from '../components/ui.component';

@Component({
  selector: 'app-tab-videos',
  standalone: true,
  imports: [CommonModule, LoaderComponent, ErrorComponent, EndpointTagComponent],
  template: `
    <app-loader *ngIf="loading" />
    <app-error  *ngIf="error" [msg]="error" />

    <div class="panel" *ngIf="!loading && !error">
      <div class="panel-header">
        <span class="panel-title">Videos — Trailers & Teasers</span>
        <app-endpoint-tag [path]="'/tv/' + showId + '/videos'" />
      </div>
      <p class="empty" *ngIf="!videos.length">No hay videos disponibles.</p>

      <div class="video-grid" *ngIf="videos.length">
        <div class="v-card" *ngFor="let v of videos; let i = index"
             (click)="openModal(v)" [class.featured]="i === 0">
          <div class="v-thumb-wrap">
            <img [src]="'https://img.youtube.com/vi/' + v.key + '/mqdefault.jpg'"
                 [alt]="v.name" class="v-thumb" />
            <div class="v-play">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="20" fill="rgba(0,0,0,0.6)"/>
                <circle cx="20" cy="20" r="19" stroke="rgba(212,164,40,0.6)" stroke-width="1"/>
                <polygon points="16,12 30,20 16,28" fill="#d4a428"/>
              </svg>
            </div>
            <div class="v-type-tag">{{ v.type }}</div>
          </div>
          <div class="v-info">
            <div class="v-name">{{ v.name }}</div>
            <div class="v-meta">
              <span class="v-official"   *ngIf="v.official">✓ Oficial</span>
              <span class="v-unofficial" *ngIf="!v.official">No oficial</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL -->
    <div class="modal-backdrop" *ngIf="activeVideo" (click)="closeModal()">
      <div class="modal" (click)="$event.stopPropagation()">

        <div class="modal-header">
          <div class="modal-title-wrap">
            <span class="modal-eyebrow">Reproduciendo</span>
            <span class="modal-title">{{ activeVideo.name }}</span>
          </div>
          <button class="modal-close" (click)="closeModal()">✕</button>
        </div>

        <div class="modal-player">
          <iframe
            [src]="safeUrl"
            title="{{ activeVideo.name }}"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen>
          </iframe>
        </div>

        <div class="modal-footer">
          <span class="v-type-tag inline">{{ activeVideo.type }}</span>
          <span class="modal-hint">ESC o click fuera para cerrar</span>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .panel {
      background: var(--panel); border: 1px solid var(--border);
      border-radius: 4px; padding: 1.5rem;
      animation: fadeUp 0.35s ease; backdrop-filter: blur(4px);
    }
    .panel-header {
      display: flex; align-items: center; justify-content: space-between;
      flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.2rem;
    }
    .panel-title {
      font-family: 'Cinzel', serif; font-size: 0.8rem;
      letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold);
    }
    .empty { color: var(--muted); font-size: 0.84rem; }

    .video-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 1rem;
    }
    .v-card {
      border: 1px solid var(--border); border-radius: 3px; overflow: hidden;
      cursor: pointer; background: rgba(18,13,8,0.8);
      transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
    }
    .v-card:hover {
      border-color: var(--gold); transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0,0,0,0.5);
    }
    .v-card.featured { grid-column: span 2; }
    @media(max-width: 500px) { .v-card.featured { grid-column: span 1; } }

    .v-thumb-wrap { position: relative; overflow: hidden; }
    .v-thumb { width: 100%; aspect-ratio: 16/9; object-fit: cover; display: block; transition: transform 0.3s; }
    .v-card:hover .v-thumb { transform: scale(1.04); }

    .v-play {
      position: absolute; inset: 0;
      display: flex; align-items: center; justify-content: center;
      opacity: 0; transition: opacity 0.2s;
    }
    .v-card:hover .v-play { opacity: 1; }

    .v-type-tag {
      position: absolute; top: 0.5rem; left: 0.5rem;
      background: rgba(0,0,0,0.75); border: 1px solid var(--border);
      color: var(--gold); font-family: 'Cinzel', serif;
      font-size: 0.55rem; letter-spacing: 0.12em; text-transform: uppercase;
      padding: 0.15rem 0.5rem; border-radius: 2px;
    }
    .v-type-tag.inline { position: static; }

    .v-info { padding: 0.7rem 0.8rem; }
    .v-name { font-size: 0.8rem; color: var(--text); font-weight: 700; line-height: 1.35; margin-bottom: 0.3rem; }
    .v-official   { font-size: 0.62rem; color: #6bcf6b; letter-spacing: 0.06em; }
    .v-unofficial { font-size: 0.62rem; color: var(--muted); letter-spacing: 0.06em; }

    /* ── MODAL ── */
    .modal-backdrop {
      position: fixed; inset: 0; z-index: 1000;
      background: rgba(4, 3, 2, 0.93);
      backdrop-filter: blur(12px);
      display: flex; align-items: center; justify-content: center;
      padding: 1rem;
      animation: scaleIn 0.2s ease;
    }
    .modal {
      width: min(880px, 100%);
      background: var(--dark2);
      border: 1px solid var(--gold);
      border-radius: 4px;
      overflow: hidden;
      box-shadow: 0 32px 80px rgba(0,0,0,0.9), 0 0 60px rgba(212,164,40,0.1);
      animation: scaleIn 0.25s ease;
    }
    .modal-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 1rem 1.2rem;
      border-bottom: 1px solid var(--border);
      gap: 1rem;
    }
    .modal-title-wrap { display: flex; flex-direction: column; overflow: hidden; min-width: 0; }
    .modal-eyebrow {
      font-family: 'Cinzel', serif; font-size: 0.55rem;
      letter-spacing: 0.3em; color: var(--gold);
      text-transform: uppercase; margin-bottom: 0.2rem;
    }
    .modal-title {
      font-family: 'Cinzel', serif; font-size: 0.95rem;
      color: var(--gold-pale); letter-spacing: 0.05em;
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .modal-close {
      background: transparent; border: 1px solid var(--border);
      color: var(--muted); width: 30px; height: 30px;
      border-radius: 50%; cursor: pointer; font-size: 0.8rem;
      display: flex; align-items: center; justify-content: center;
      transition: border-color 0.2s, color 0.2s; flex-shrink: 0;
    }
    .modal-close:hover { border-color: var(--red-bright); color: #e06060; }

    /* El iframe ocupa exactamente el espacio 16:9 */
    .modal-player {
      position: relative; width: 100%; aspect-ratio: 16 / 9;
      background: #000;
    }
    .modal-player iframe {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      border: none;
    }

    .modal-footer {
      display: flex; align-items: center; justify-content: space-between;
      padding: 0.7rem 1.2rem; border-top: 1px solid var(--border);
    }
    .modal-hint {
      font-family: 'Cinzel', serif; font-size: 0.58rem;
      color: var(--muted); letter-spacing: 0.1em;
    }
  `]
})
export class TabVideosComponent implements OnInit {
  videos: Video[] = [];
  loading = true;
  error   = '';
  showId  = environment.showId;

  activeVideo: Video | null        = null;
  safeUrl:     SafeResourceUrl | null = null;

  constructor(
    private tmdb:      TmdbService,
    private sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.tmdb.getVideos().subscribe({
      next: d => {
        this.videos  = d.results.filter(v => v.site === 'YouTube').slice(0, 9);
        this.loading = false;
      },
      error: e => { this.error = e.message; this.loading = false; }
    });
  }

  openModal(v: Video): void {
    this.activeVideo = v;
    // DomSanitizer es obligatorio para que Angular permita la URL del iframe
    this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${v.key}?autoplay=1&rel=0&modestbranding=1`
    );
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.activeVideo = null;
    this.safeUrl     = null;
    document.body.style.overflow = '';
  }

  @HostListener('document:keydown.escape')
  onEsc(): void {
    if (this.activeVideo) this.closeModal();
  }
}
