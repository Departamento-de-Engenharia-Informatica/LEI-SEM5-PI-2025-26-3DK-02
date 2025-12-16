import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-activate',
  standalone: true,
  templateUrl: './activate.component.html',
  styleUrls: ['./activate.component.scss'],
  imports: [CommonModule]
})
export class ActivateComponent {
  error: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error = "Missing token.";
      return;
    }

    console.log("Activation token received:", token);

    // Only use sessionStorage if we're in the browser
    if (isPlatformBrowser(this.platformId)) {
      sessionStorage.setItem("activation_token", token);
    }
    // Step 1 — Validate token with backend
    const res = await fetch(`${environment.apiUrl}auth/google/activation/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token })
    });

    const data = await res.json();

    if (!res.ok || !data.valid) {
      this.error = "Activation link invalid or expired.";
      return;
    }

    // Step 2 — Redirect to Google OAuth (browser-only)
    if (isPlatformBrowser(this.platformId)) {
      const clientId = "641993645473-k6qpngjvtk45tf7ias69pjav4enehd8c.apps.googleusercontent.com";
      const redirectUri = environment.frontendUrl + "/";
      const scope = "openid profile email";

      const googleUrl =
        `https://accounts.google.com/o/oauth2/v2/auth?response_type=code` +
        `&client_id=${clientId}` +
        `&redirect_uri=${redirectUri}` +
        `&scope=${scope}` +

        `&prompt=consent` +
        `&state=activation`;

      window.location.href = googleUrl;
    }
  }
}
