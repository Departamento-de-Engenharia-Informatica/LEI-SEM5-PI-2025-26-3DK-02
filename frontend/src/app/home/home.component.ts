import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Port3DComponent } from '../port3d/port3d.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, TranslateModule, Port3DComponent],
  templateUrl: './home.html',
  styleUrls: ['./home.scss']
})
export class HomeComponent {
}
