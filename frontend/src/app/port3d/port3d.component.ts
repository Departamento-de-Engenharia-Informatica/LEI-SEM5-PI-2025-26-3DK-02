import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-port3d',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './port3d.component.html',
  styleUrls: ['./port3d.component.scss']
})
export class Port3DComponent implements AfterViewInit, OnDestroy {
  private moduleScriptId = 'port3d-module-script';
  private importMapId = 'port3d-import-map';
  private styleLinkId = 'port3d-styles';

  ngAfterViewInit(): void {
    this.addImportMap();
    this.addStylesheet();
    this.addModuleScript();
  }

  ngOnDestroy(): void {
    const s = document.getElementById(this.moduleScriptId);
    if (s && s.parentElement) s.parentElement.removeChild(s);
    // keep importmap/styles for subsequent navigation; remove if desired
  }

  private addImportMap() {
    if (!document.getElementById(this.importMapId)) {
      const im = document.createElement('script');
      im.type = 'importmap';
      im.id = this.importMapId;
      im.text = JSON.stringify({
        imports: {
          "three": "https://unpkg.com/three@0.165.0/build/three.module.js",
          "three/": "https://unpkg.com/three@0.165.0/"
        }
      });
      document.head.appendChild(im);
    }
  }

  private addStylesheet() {
    if (!document.getElementById(this.styleLinkId)) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/assets/Port3D/styles.css';
      link.id = this.styleLinkId;
      document.head.appendChild(link);
    }
  }

  private addModuleScript() {
    const existing = document.getElementById(this.moduleScriptId);
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.type = 'module';
    script.id = this.moduleScriptId;
    script.src = '/assets/Port3D/app.js';
    document.body.appendChild(script);
  }
}

