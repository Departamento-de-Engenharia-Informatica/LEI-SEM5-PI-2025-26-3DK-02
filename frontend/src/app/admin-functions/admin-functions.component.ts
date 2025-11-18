import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService, UserDTO } from '../services/admin.service';

@Component({
  selector: 'app-admin-functions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-functions.component.html',
  styleUrls: ['./admin-functions.component.scss']
})
export class AdminFunctionsComponent implements OnInit {
  users: UserDTO[] = [];
  filteredUsers: UserDTO[] = [];
  loading = false;
  error: string | null = null;
  searchTerm = '';
  processingAction = false;

  roleOptions = ['Unknown', 'Admin', 'PortOfficer', 'ShippingRepresentative', 'LogisticsOperator'];

  constructor(private adminService: AdminService) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.error = null;

    this.adminService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.filteredUsers = users;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Erro ao carregar utilizadores: ' + (error.error?.message || error.message);
        this.loading = false;
      }
    });
  }

  filterUsers() {
    if (!this.searchTerm) {
      this.filteredUsers = this.users;
      return;
    }

    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user =>
      user.name.toLowerCase().includes(term) ||
      user.email.toLowerCase().includes(term) ||
      user.role.toLowerCase().includes(term)
    );
  }

  activateUser(email: string) {
    this.processingAction = true;
    this.adminService.activateUser(email).subscribe({
      next: () => {
        this.loadUsers();
        this.processingAction = false;
      },
      error: (error) => {
        this.error = 'Erro ao ativar utilizador: ' + (error.error?.message || error.message);
        this.processingAction = false;
      }
    });
  }

  deactivateUser(email: string) {
    this.processingAction = true;
    this.adminService.deactivateUser(email).subscribe({
      next: () => {
        this.loadUsers();
        this.processingAction = false;
      },
      error: (error) => {
        this.error = 'Erro ao desativar utilizador: ' + (error.error?.message || error.message);
        this.processingAction = false;
      }
    });
  }

  changeRole(email: string, role: string) {
    if (this.processingAction) return;

    this.processingAction = true;
    this.adminService.changeRole(email, role).subscribe({
      next: () => {
        this.loadUsers();
        this.processingAction = false;
      },
      error: (error) => {
        this.error = 'Erro ao alterar role: ' + (error.error?.message || error.message);
        this.processingAction = false;
        this.loadUsers(); // Recarregar para reset
      }
    });
  }

  clearError() {
    this.error = null;
  }
}
