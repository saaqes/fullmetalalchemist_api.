import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="loader">
      <div class="spinner"></div>
      <span>Cargando...</span>
    </div>`,
  styles: [`
    .loader {
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; padding: 3rem; gap: 1rem;
      color: var(--muted); font-size: 0.78rem; letter-spacing: 0.15em; text-transform: uppercase;
    }
    .spinner {
      width: 32px; height: 32px;
      border: 2px solid var(--border);
      border-top-color: var(--gold);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
  `]
})
export class LoaderComponent {}

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [CommonModule],
  template: `<div class="err">⚠ {{ msg }}</div>`,
  styles: [`
    .err {
      background: rgba(42,10,10,0.7); border: 1px solid var(--red);
      border-radius: 4px; padding: 1rem 1.2rem;
      color: #e08080; font-size: 0.84rem;
    }
  `]
})
export class ErrorComponent {
  @Input() msg = '';
}

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `<span class="badge" [class.red]="color==='red'" [class.green]="color==='green'"><ng-content /></span>`,
  styles: [`
    .badge {
      font-family: 'Cinzel', serif; font-size: 0.58rem; letter-spacing: 0.1em;
      text-transform: uppercase; padding: 0.2rem 0.6rem;
      border: 1px solid var(--border); border-radius: 2px;
      color: var(--gold); background: rgba(26,18,8,0.7);
    }
    .red   { border-color: var(--red-bright); color: #e06060; background: rgba(42,10,10,0.5); }
    .green { border-color: #2a5a2a; color: #6bcf6b; background: rgba(10,30,10,0.5); }
  `]
})
export class BadgeComponent {
  @Input() color: 'default' | 'red' | 'green' = 'default';
}

@Component({
  selector: 'app-endpoint-tag',
  standalone: true,
  template: `<code class="ep">GET {{ path }}</code>`,
  styles: [`
    .ep {
      display: inline-block; font-family: monospace; font-size: 0.68rem;
      color: var(--muted); background: rgba(10,8,6,0.6);
      padding: 0.3rem 0.7rem; border-radius: 3px;
      border-left: 2px solid var(--gold); margin-bottom: 1.2rem;
    }
  `]
})
export class EndpointTagComponent {
  @Input() path = '';
}
