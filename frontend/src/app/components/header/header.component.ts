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

  navigateToFragment(fragment: string, event?: Event) {
    console.debug('[Header] navigateToFragment called', fragment);
    event?.preventDefault();
    event?.stopPropagation();

    fragment = (fragment || '').trim().replace(/^#|^\//, '');
    if (!fragment) return;

    const current = this.router.url.split('?')[0].split('#')[0];
    const isOnHome = current === '/' || current === '' || current.startsWith('/home');

    if (!isOnHome) {
      this.router.navigate(['/']).then(() => {
        console.debug('[Header] navigated to /, now waiting for element', fragment);
        this.waitForAndScroll(fragment, 5000);
      });
      return;
    }

    const el = document.getElementById(fragment);
    if (el) {
      console.debug('[Header] element found, scrolling', el);
      this.scrollElementIntoViewWithOffset(el);
    } else {
      console.debug('[Header] element not found, waiting', fragment);
      this.waitForAndScroll(fragment, 5000);
    }
  }

  private waitForAndScroll(sectionId: string, timeoutMs = 3000, intervalMs = 100) {
    const start = Date.now();
    const tryFind = () => {
      const el = document.getElementById(sectionId);
      console.debug('[Header] waitForAndScroll try', { sectionId, elapsed: Date.now() - start, el });
      if (el) {
        console.debug('[Header] waitForAndScroll found element, scrolling', el);
        this.scrollElementIntoViewWithOffset(el);
        return;
      }
      if (Date.now() - start > timeoutMs) return; // timeout
      setTimeout(tryFind, intervalMs);
    };
    tryFind();
  }

  private scrollElementIntoViewWithOffset(el: HTMLElement) {
    try {
      const header = document.querySelector('.main-header') as HTMLElement | null;
      const headerHeight = header ? header.offsetHeight : 0;
      const rect = el.getBoundingClientRect();
      const absoluteTop = rect.top + window.pageYOffset;
      const target = Math.max(0, absoluteTop - headerHeight - 8);
      window.scrollTo({ top: target, behavior: 'smooth' });
    } catch (e) {
      // fallback
      el.scrollIntoView({ behavior: 'smooth' });
    }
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
