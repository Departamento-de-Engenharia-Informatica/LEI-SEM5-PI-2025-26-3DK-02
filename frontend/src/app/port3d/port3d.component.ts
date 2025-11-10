import { Component } from '@angular/core';

@Component({
  selector: 'app-port3d',
  standalone: true,
  template: `<iframe 
    src="assets/Port3D/index.html" 
    class="port3d-iframe"
    frameborder="0"
    title="Port 3D Visualization">
  </iframe>`,
  styles: [`
    .port3d-iframe {
      width: 100%;
      height: 100%;
      border: none;
      display: block;
    }
  `]
})
export class Port3DComponent {
}

