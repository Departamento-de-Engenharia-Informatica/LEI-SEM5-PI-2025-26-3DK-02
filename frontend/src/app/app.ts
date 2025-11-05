import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThreeSceneComponent } from './three-scene/three-scene';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,    // ✅ Permite usar *ngIf e *ngFor
    RouterOutlet,
    ThreeSceneComponent
  ],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})
export class App {
  protected readonly title = signal('frontend');

  mostrarModal = false;

  abrirModal(event?: Event) {
    event?.preventDefault();
    this.mostrarModal = true;
  }

  fecharModal() {
    this.mostrarModal = false;
  }

  fecharModalFora(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal')) {
      this.fecharModal();
    }
  }
}
