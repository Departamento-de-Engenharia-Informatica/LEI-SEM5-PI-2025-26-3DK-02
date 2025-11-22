/*import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaterialModule } from '../../../../../shared/material.module';
import { CargoManifestDto } from '../../models/vvn.dto';

import { VvnService } from '../../services/vvn.service';
import {
  VesselVisitNotificationDto,
  ContainerDto,
  ManifestType,
  CargoType
} from '../../models/vvn.dto';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';

@Component({
  selector: 'app-vvn-edit',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule,MatSlideToggleModule],
  templateUrl: './vvn-edit.component.html',
  styleUrls: ['./vvn-edit.component.scss']
})
export class VvnEditComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private vvnService = inject(VvnService);
  private snackBar = inject(MatSnackBar);

  vvn: VesselVisitNotificationDto | null = null;
  loading = true;
  saving = false;

  // Used for the "Add manifest" card (local model)
  newManifest: CargoManifestDto = {
    type: ManifestType.Unloading,
    containers: [],
    totalContainers: 0,
    processingTime: 1
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    if (!id) {
      this.snackBar.open('Missing VVN id', 'OK', { duration: 3000 });
      this.router.navigate(['/vvn']);
      return;
    }
    this.loadVvn(id);
  }

normalizeDate(date: string | null | undefined): string {
  if (!date) return '';   // returns empty string if null
  const d = new Date(date);
  return d.toISOString().slice(0, 16);
}

  loadVvn(id: string) {
  this.loading = true;
  this.saving = false;

  this.vvnService.getById(id).subscribe({
    next: (d) => {
      // Create a deep copy so Angular detects changes
      this.vvn = { ...d };

      // Normalize dates SAFELY
      this.vvn.eta = d.eta ? this.normalizeDate(d.eta) : '';
      this.vvn.etd = d.etd ? this.normalizeDate(d.etd) : '';

      // Ensure arrays exist
      this.vvn.containersInfo = d.containersInfo ?? [];
      this.vvn.crewDto = d.crewDto ?? [];
      this.vvn.vesselsDto = d.vesselsDto ?? [];
      this.vvn.securityMembersIds = d.securityMembersIds ?? [];

      this.loading = false;

      setTimeout(() => {}, 0);
    },
    error: (err) => {
      console.error(err);
      this.snackBar.open('Failed to load VVN', 'OK', { duration: 3000 });
      this.router.navigate(['/vvn']);
    }
  });
}


  // ----------------------
  // ETA/ETD
  // ----------------------
  saveEtd() {
  if (!this.vvn) return;
  this.saving = true;

  this.vvnService.updateEtaEtd(this.vvn.id, this.vvn.eta, this.vvn.etd)
    .subscribe({
      next: () => {
        this.snackBar.open('ETD updated', 'OK', { duration: 3000 });
        this.loadVvn(this.vvn!.id);  
        this.saving = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Error updating ETD', 'OK', { duration: 3000 });
        this.saving = false;
      }
    });
}


  // ----------------------
  // Special instructions
  // ----------------------
  saveSpecialInstructions() {
  if (!this.vvn) return;
  this.saving = true;

  this.vvnService.updateSpecialInstructions(this.vvn.id, this.vvn.specialInstructions)
    .subscribe({
      next: () => {
        this.snackBar.open('Special instructions saved', 'OK', { duration: 3000 });
        this.loadVvn(this.vvn!.id);  
        this.saving = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Failed to save instructions', 'OK', { duration: 3000 });
        this.saving = false;
      }
    });
}


  // ----------------------
  // Dangerous cargo toggle
  // ----------------------
  toggleDangerousCargo() {
  if (!this.vvn) return;
  this.saving = true;

  this.vvnService.toggleDangerousCargo(this.vvn.id)
    .subscribe({
      next: () => {
        this.snackBar.open('Dangerous cargo updated', 'OK', { duration: 3000 });
        this.loadVvn(this.vvn!.id); 
        this.saving = false;
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Failed to update dangerous cargo', 'OK', { duration: 3000 });
        this.saving = false;
      }
    });
}

  // ----------------------
  // MANIFEST: add / remove / edit containers
  // ----------------------
  // Add a container locally to the "new manifest" (the Add Manifest card)
  addContainerToNewManifest() {
    this.newManifest.containers.push({
      containerId: '',
      cargoType: CargoType.General,
      contents: '',
      bay: 1,
      row: 1,
      tier: 1
    } as ContainerDto);
  }

  removeContainerFromNewManifest(idx: number) {
    this.newManifest.containers.splice(idx, 1);
  }

  // Add the new manifest to backend (POST) — backend returns updated VVN
  addManifest() {
  if (!this.vvn) return;

  this.newManifest.totalContainers = this.newManifest.containers.length;
  this.saving = true;

  this.vvnService.addCargoManifest(this.vvn.id, this.newManifest)
    .subscribe({
      next: () => {
        this.snackBar.open('Manifest added', 'OK', { duration: 3000 });
        this.loadVvn(this.vvn!.id);    
        this.newManifest = {
          type: ManifestType.Unloading,
          containers: [],
          totalContainers: 0,
          processingTime: 1
        };
        this.saving = false;
      },
      error: err => {
        console.error(err);
        this.snackBar.open('Failed to add manifest', 'OK', { duration: 3000 });
        this.saving = false;
      }
    });
}


  // Remove manifest by type (backend endpoint available)
  removeManifest(type: number) {
  if (!this.vvn) return;
  if (!confirm('Are you sure you want to remove this manifest?')) return;

  this.saving = true;

  this.vvnService.removeCargoManifest(this.vvn.id, String(type))
    .subscribe({
      next: () => {
        this.snackBar.open('Manifest removed', 'OK', { duration: 3000 });
        this.loadVvn(this.vvn!.id);   
        this.saving = false;
      },
      error: err => {
        console.error(err);
        this.snackBar.open('Failed to remove manifest', 'OK', { duration: 3000 });
        this.saving = false;
      }
    });
}


  // Edit/save an existing manifest (we replace it by removing by type then re-adding the modified manifest)
  updateManifest(typeKey: number, manifest: CargoManifestDto) {
  if (!this.vvn) {
    console.error('VVN not loaded');
    return;
  }

  this.saving = true;

  this.vvnService.removeCargoManifest(this.vvn.id, String(typeKey)).subscribe({
    next: () => {
      this.vvnService.addCargoManifest(this.vvn!.id, manifest).subscribe({
        next: (updated) => {
          this.vvn = updated;
          this.snackBar.open('Manifest updated', 'OK', { duration: 3000 });
          this.saving = false;
        },
        error: (err) => {
          console.error(err);
          this.snackBar.open(
            'Failed to re-add updated manifest',
            'OK',
            { duration: 3000 }
          );
          this.saving = false;
        }
      });
    },
    error: (err) => {
      console.error(err);
      this.snackBar.open(
        'Failed to remove old manifest',
        'OK',
        { duration: 3000 }
      );
      this.saving = false;
    }
  });
}

// -------------------------------------------------------------
// Save an existing manifest (wrapper for updateManifest())
// -------------------------------------------------------------
saveExistingManifest(mi: number) {
  if (!this.vvn) return;

  const manifest = this.vvn.containersInfo[mi];
  manifest.totalContainers = manifest.containers?.length ?? 0;

  this.saving = true;

  this.vvnService.removeCargoManifest(this.vvn.id, String(manifest.type))
    .subscribe({
      next: () => {
        this.vvnService.addCargoManifest(this.vvn!.id, manifest)
          .subscribe({
            next: () => {
              this.snackBar.open('Manifest updated', 'OK', { duration: 3000 });
              this.loadVvn(this.vvn!.id);  
              this.saving = false;
            },
            error: err => {
              console.error(err);
              this.snackBar.open('Failed to re-add manifest', 'OK', { duration: 3000 });
              this.saving = false;
            }
          });
      },
      error: err => {
        console.error(err);
        this.snackBar.open('Failed to remove old manifest', 'OK', { duration: 3000 });
        this.saving = false;
      }
    });
}



  // Add container to an existing manifest (local + then persist by saveExistingManifest)
  addContainerToExisting(manifestIndex: number) {
    if (!this.vvn) return;
    const m = this.vvn.containersInfo[manifestIndex];
    if (!m) return;
    m.containers = m.containers ?? [];
    m.containers.push({
      containerId: '',
      cargoType: CargoType.General,
      contents: '',
      bay: 1,
      row: 1,
      tier: 1
    } as ContainerDto);
  }

  removeContainerFromExisting(manifestIndex: number, containerIndex: number) {
    if (!this.vvn) return;
    const m = this.vvn.containersInfo[manifestIndex];
    if (!m || !m.containers) return;
    m.containers.splice(containerIndex, 1);
  }

  // ----------------------
  // Submit for approval
  // ----------------------
  submitForApproval() {
  if (!this.vvn) return;
  if (!confirm('Submit this VVN for approval?')) return;

  this.saving = true;

  this.vvnService.submit(this.vvn.id).subscribe({
    next: () => {
      this.snackBar.open('VVN submitted', 'OK', { duration: 3000 });
      this.router.navigate(['/vvn']);   
    },
    error: (err) => {
      console.error(err);
      this.snackBar.open('Failed to submit VVN', 'OK', { duration: 3000 });
      this.saving = false;
    }
  });
}


}*/
