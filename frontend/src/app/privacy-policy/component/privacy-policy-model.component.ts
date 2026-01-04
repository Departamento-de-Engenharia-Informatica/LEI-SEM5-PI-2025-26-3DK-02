import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrivacyPolicyService } from '../services/privacy-policy.service';
import { PrivacyPolicyDTO } from '../models/privacy-policy.dto';

@Component({
  selector: 'app-privacy-policy-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './privacy-policy-modal.component.html'
})
export class PrivacyPolicyModalComponent implements OnInit {

  show = false;
  policy: PrivacyPolicyDTO | null = null;

  constructor(private privacyPolicyService: PrivacyPolicyService) {}

  ngOnInit() {
    const shouldShow =
      localStorage.getItem('showPrivacyPolicyModal') === 'true';

    if (shouldShow) {
      this.open();
    }
  }

  open() {
    this.show = true;
    this.privacyPolicyService
      .getCurrentPolicy()
      .subscribe(p => this.policy = p);
  }

  accept() {
    if (!this.policy) return;

    localStorage.setItem(
      'acceptedPrivacyPolicyVersion',
      String(this.policy.version)
    );

    localStorage.removeItem('showPrivacyPolicyModal');
    this.show = false;
  }
}
