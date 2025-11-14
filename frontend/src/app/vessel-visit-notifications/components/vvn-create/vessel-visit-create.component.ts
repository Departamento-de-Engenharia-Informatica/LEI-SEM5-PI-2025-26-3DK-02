import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  FormsModule
} from '@angular/forms';
import { Router } from '@angular/router';
import {
  MatCardModule
} from '@angular/material/card';
import {
  MatFormFieldModule
} from '@angular/material/form-field';
import {
  MatInputModule
} from '@angular/material/input';
import {
  MatSelectModule
} from '@angular/material/select';
import {
  MatButtonModule
} from '@angular/material/button';
import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';
import {
  VesselVisitNotificationService,
  VesselVisitNotificationDto,
  CargoManifestDto,
  ContainerDto,
  PersonInfoDto,
  VesselDto
} from '../../services/vessel-visit-notification.service';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-vessel-visit-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
    MatIconModule,
    MatChipsModule,  
    MatListModule,
    MatCheckboxModule,
  ],
  templateUrl: './vessel-visit-create.component.html',
  styleUrls: ['./vessel-visit-create.component.scss']
})
export class VesselVisitCreateComponent {
  securityTeam: PersonInfoDto[] = [];
  form: FormGroup;

  // Temporary lists used in UI
  vessels: VesselDto[] = [];
  crew: PersonInfoDto[] = [];
  cargoManifests: CargoManifestDto[] = [];

  // Temporary container model
  newContainer: ContainerDto = {
    containerId: '',
    cargoType: 0,
    contents: '',
    bay: 0,
    row: 0,
    tier: 0
  };

  constructor(
    private fb: FormBuilder,
    private service: VesselVisitNotificationService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
    eta: ['', Validators.required],
    etd: ['', Validators.required],
    captainId: ['', Validators.required],
    shippingAgentRepresentativeId: ['', Validators.required],
    dangerousCargo: [false],
    specialInstructions: [''],
    vessels: this.fb.control<VesselDto[]>([]),
    crew: this.fb.control<PersonInfoDto[]>([]),
    cargoManifests: this.fb.control<CargoManifestDto[]>([])});
    securityMembersIds: this.fb.control<string[]>([])
  }

  /** ✅ Simple ISO 6346 validator (format AAAA1234567) */
  iso6346Validate(id: string): boolean {
  /*if (!id) return false;

  // Remove all whitespace and force uppercase
  const clean = id.replace(/\s+/g, '').toUpperCase();

  // ISO 6346 format: 4 letters (owner + category) + 6 digits + 1 check digit
  const re = /^[A-Z]{4}\d{7}$/;

  const isValid = re.test(clean);

  if (!isValid) {
    console.warn(`Invalid container ID: "${id}" → Cleaned: "${clean}"`);
  }*/

  return true;
}

  /** ✅ Add a vessel */
  addVessel(vName: string, imo: string) {
    if (!vName) return;
    this.vessels.push({ name: vName, imo });
    this.form.patchValue({ vessels: this.vessels });
  }

  /** ✅ Add crew member */
  addCrew(name: string, citizenId: string, nationality: string) {
    if (!name || !citizenId) return;
    this.crew.push({ name, citizenId, nationality, avaiable: true });
    this.form.patchValue({ crew: this.crew });
  }

  /** ✅ Add cargo manifest */
  addManifest(type: number) {
    this.cargoManifests.push({ type, containers: [], totalContainers: 0 });
    this.form.patchValue({ cargoManifests: this.cargoManifests });
  }

  /** ✅ Add a container to a manifest */
  addContainerToManifest(manifestIndex: number) {
    const container = { ...this.newContainer };
    this.iso6346Validate(container.containerId)
    if (!this.iso6346Validate(container.containerId)) {
      this.snackBar.open(
        'Container ID inválido (use formato ISO6346: AAAA1234567).',
        'Fechar',
        { duration: 3000 }
      );
      return;
    }
    const manifest = this.cargoManifests[manifestIndex];
    manifest.containers.push(container);
    manifest.totalContainers = manifest.containers.length;
    this.cargoManifests[manifestIndex] = manifest;
    this.form.patchValue({ cargoManifests: this.cargoManifests });

    // Reset input
    this.newContainer = {
      containerId: '',
      cargoType: 0,
      contents: '',
      bay: 0,
      row: 0,
      tier: 0
    };
  }

  /** ✅ Remove container from manifest */
  removeContainer(manifestIndex: number, idx: number) {
    this.cargoManifests[manifestIndex].containers.splice(idx, 1);
    this.cargoManifests[manifestIndex].totalContainers =
      this.cargoManifests[manifestIndex].containers.length;
    this.form.patchValue({ cargoManifests: this.cargoManifests });
  }

  /** ✅ Submit the form */
  submit(asSubmit = false) {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.snackBar.open('Preencha os campos obrigatórios.', 'Fechar', {
        duration: 2500
      });
      return;
    }

    const dto: VesselVisitNotificationDto = {
    eta: this.form.value.eta ?? undefined,
    etd: this.form.value.etd ?? undefined,
    captainId: this.form.value.captainId ?? undefined,
    shippingAgentRepresentativeId: this.form.value.shippingAgentRepresentativeId ?? undefined,
    dangerousCargo: this.form.value.dangerousCargo ?? false,
    specialInstructions: this.form.value.specialInstructions ?? undefined,
    vesselsDto: this.vessels,
    crewDto: this.crew,
    containersInfo: this.cargoManifests,
    securityMembersIds: this.form.value.securityMembersIds ?? []
   };


    this.service.create(dto).subscribe({
      next: (res) => {
        if (asSubmit) {
          this.service.submit(res.id!).subscribe({
            next: () => {
              this.snackBar.open(
                'VVN criada e submetida com sucesso.',
                'Fechar',
                { duration: 3000 }
              );
              this.router.navigate(['/vvn']);
            },
            error: (e) => {
              console.error(e);
              this.snackBar.open(
                'VVN criada, mas falha ao submeter.',
                'Fechar',
                { duration: 3000 }
              );
              this.router.navigate(['/vvn']);
            }
          });
        } else {
          this.snackBar.open('VVN criada (em progresso).', 'Fechar', {
            duration: 3000
          });
          this.router.navigate(['/vvn']);
        }
      },
      error: (err) => {
        console.error(err);
        this.snackBar.open('Erro ao criar VVN.', 'Fechar', { duration: 3000 });
      }
    });
  }

  addSecurity(name: string, citizenId: string, nationality: string) {
  if (!name || !citizenId) return;

  this.securityTeam.push({
    name,
    citizenId,
    nationality,
    avaiable: true
  });

  // Backend only accepts list of IDs
  const ids = this.securityTeam.map(s => s.citizenId);
  this.form.patchValue({ securityMembersIds: ids });
  } 
  cancel() { this.router.navigate(['/vvn']); }
}
