import { Component, OnInit, OnDestroy, Renderer2, Inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-port3d',
  standalone: true,
  template: `
    <div class="port3d-page">
      <div id="viewport"></div>
      <div id="infoOverlay" class="hidden">
        <h3>Detalhes do Elemento</h3>
        <div id="overlayContent"></div>
      </div>
    </div>
  `,
  styles: [
    `:host { display: block; height: 100%; }
     .port3d-page { width: 100%; height: 100%; }
     #viewport { width: 100%; height: 100%; }
     #infoOverlay.hidden { display: none; }
    `
  ]
})
export class Port3DComponent implements OnInit, OnDestroy {
  private scriptEl: HTMLScriptElement | null = null;
  private importMapEl: HTMLScriptElement | null = null;
  private linkEl: HTMLLinkElement | null = null;

  constructor(private renderer: Renderer2, @Inject(DOCUMENT) private document: Document) {}

  ngOnInit() {
    // Inject stylesheet for the Port3D assets
    const link = this.renderer.createElement('link') as HTMLLinkElement;
    link.rel = 'stylesheet';
    link.href = '/assets/Port3D/styles.css';
    this.linkEl = link;
    this.renderer.appendChild(this.document.head, link);

    // Inject importmap required by the port3d module
    const importMap = {
      imports: {
        "three": "https://unpkg.com/three@0.165.0/build/three.module.js",
        "three/": "https://unpkg.com/three@0.165.0/"
      }
    };
    const im = this.renderer.createElement('script') as HTMLScriptElement;
    im.type = 'importmap';
    // .text is supported; assign via textContent as safe fallback
    im.textContent = JSON.stringify(importMap);
    this.importMapEl = im;
    this.renderer.appendChild(this.document.head, im);

    // Inject module script that boots the Port3D app
    const scr = this.renderer.createElement('script') as HTMLScriptElement;
    scr.type = 'module';
    scr.src = '/assets/Port3D/app.js';
    this.scriptEl = scr;
    this.renderer.appendChild(this.document.body, scr);
  }

  ngOnDestroy() {
    if (this.scriptEl) {
      try { this.renderer.removeChild(this.document.body, this.scriptEl); } catch {}
      this.scriptEl = null;
    }
    if (this.importMapEl) {
      try { this.renderer.removeChild(this.document.head, this.importMapEl); } catch {}
      this.importMapEl = null;
    }
    if (this.linkEl) {
      try { this.renderer.removeChild(this.document.head, this.linkEl); } catch {}
      this.linkEl = null;
    }
  }
}
