import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-manage-users',
  templateUrl: './manage-users.component.html',
  styleUrls: ['./manage-users.component.scss'],
})
export class ManageUsersComponent implements OnInit {
  users: User[] = [];
  isLoading = true;
  message = '';
  errorMessage = '';

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Failed to load user accounts.';
      },
    });
  }

  toggleRole(user: User): void {
    const newRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    if (confirm(`Change role of "${user.name}" to ${newRole}?`)) {
      this.userService.updateUserRole(user._id, newRole).subscribe({
        next: (updated) => {
          user.role = updated.role;
          this.message = `Role updated to ${newRole} for ${user.name}`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to update user role.';
        },
      });
    }
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to remove user "${user.name}"?`)) {
      this.userService.deleteUser(user._id).subscribe({
        next: () => {
          this.users = this.users.filter((u) => u._id !== user._id);
          this.message = `User "${user.name}" deleted.`;
          setTimeout(() => (this.message = ''), 3000);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to delete user.';
        },
      });
    }
  }
}
