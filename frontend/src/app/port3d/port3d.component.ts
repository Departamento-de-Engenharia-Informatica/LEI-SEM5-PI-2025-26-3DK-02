import { Component, AfterViewInit, OnDestroy, Renderer2, Inject, ElementRef, ViewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { startPort3D } from './port3d-lib';

@Component({
  selector: 'app-port3d',
  standalone: true,
  template: `
    <div class="port3d-page">
      <div #viewport id="viewport"></div>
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
export class Port3DComponent implements AfterViewInit, OnDestroy {
  @ViewChild('viewport', { static: true }) viewportRef!: ElementRef<HTMLDivElement>;

  private linkEl: HTMLLinkElement | null = null;
  private disposeFn: (() => void) | null = null;

  constructor(private renderer: Renderer2, @Inject(DOCUMENT) private document: Document) {}

  ngAfterViewInit() {
    // Ensure styles are available
    const link = this.renderer.createElement('link') as HTMLLinkElement;
    link.rel = 'stylesheet';
    link.href = '/assets/Port3D/styles.css';
    this.linkEl = link;
    this.renderer.appendChild(this.document.head, link);

    // Start the port3d app using the integrated library
    try {
      const dispose = startPort3D(this.viewportRef.nativeElement);
      // startPort3D may return a promise resolving to dispose function or a direct dispose
      if (dispose && typeof (dispose as any).then === 'function') {
        // Promise
        (dispose as Promise<any>).then((fn: any) => { this.disposeFn = fn; }).catch((e:any)=>console.error('startPort3D failed', e));
      } else {
        this.disposeFn = dispose as any;
      }
    } catch (e) {
      console.error('Failed to start Port3D:', e);
    }
  }

  ngOnDestroy() {
    if (this.disposeFn) {
      try { this.disposeFn(); } catch {}
      this.disposeFn = null;
    }
    if (this.linkEl) {
      try { this.renderer.removeChild(this.document.head, this.linkEl); } catch {}
      this.linkEl = null;
    }
  }
}
