import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PrivacyPolicyService } from '../services/privacy-policy.service';
import { PrivacyPolicyDTO } from '../models/privacy-policy.dto';

@Component({
  standalone: true,
  selector: 'app-privacy-policy-admin',
  imports: [CommonModule, FormsModule],
  templateUrl: './privacy-policy-admin.component.html'
})
export class PrivacyPolicyAdminComponent implements OnInit {

  content = '';
  history: PrivacyPolicyDTO[] = [];
  publishing = false;

  constructor(private privacyPolicyService: PrivacyPolicyService) {}

  ngOnInit() {
    this.loadHistory();
  }

  loadHistory() {
    this.privacyPolicyService
      .getPolicyHistory()
      .subscribe(p => this.history = p);
  }

  publish() {
    if (!this.content.trim()) return;

    this.publishing = true;

    this.privacyPolicyService
      .publishPolicy(this.content, 'admin')
      .subscribe(() => {
        this.content = '';
        this.publishing = false;
        this.loadHistory();
      });
  }
}
