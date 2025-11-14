import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  imports: [CommonModule],
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
  name: string | null = null;
  foto: string | null = null;
  role: string | null = null;
  dropdownOpen = false;

  constructor(private auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.name = this.auth.getName();
    this.foto = this.auth.getFoto();
    this.role = this.auth.getRole();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
    this.dropdownOpen = false;
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
