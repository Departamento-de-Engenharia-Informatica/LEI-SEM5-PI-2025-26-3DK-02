import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  FormControl
} from '@angular/forms';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatStepperModule } from '@angular/material/stepper';

import { VvnService } from '../../services/vvn.service';
import { VesselService, VesselDto } from '../../../vessel/services/vessel.service';
import {
  ShippingAgentRepresentativeService,
  ShippingAgentRepresentativeDto
} from '../../../shipping-agent/shipping-agent-representaive/shipping-agent-representative.service';
import { DockService, DockDTO } from '../../../docks/services/dock.service';
import { PersonInfoService, PersonInfoDto } from '../../../person-info.service';

@Component({
  selector: 'app-vvn-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatExpansionModule,
    MatStepperModule
  ],
  templateUrl: './vvn-create.component.html',
  styleUrls: ['./vvn-create.component.scss']
})
export class VvnCreateComponent {
  private fb = inject(FormBuilder);
  private service = inject(VvnService);
  private vesselService = inject(VesselService);
  private repService = inject(ShippingAgentRepresentativeService);
  public router = inject(Router);
  private dockService = inject(DockService);
  private personService = inject(PersonInfoService);

  loading = false;
  error: string | null = null;

  vesselList: VesselDto[] = [];
  repList: ShippingAgentRepresentativeDto[] = [];
  dockList: DockDTO[] = [];
  crewList: PersonInfoDto[] = [];

  form = this.fb.group({
    eta: ['', Validators.required],
    etd: ['', Validators.required],
    shippingAgentRepresentativeId: ['', Validators.required],

    captainId: ['', Validators.required],
    crewDto: this.fb.array([]),

    securityMembersIds: this.fb.array([]),

    vessels: this.fb.array([]),

    containersInfo: this.fb.array([]),

    dangerousCargo: [false],
    specialInstructions: [''],
    assignedDockId: ['']
  });

  // ===== GETTERS =====
  get crew(): FormArray { return this.form.get('crewDto') as FormArray; }
  get security(): FormArray { return this.form.get('securityMembersIds') as FormArray; }
  get manifests(): FormArray { return this.form.get('containersInfo') as FormArray; }
  get vesselsArr(): FormArray { return this.form.get('vessels') as FormArray; }

  constructor() {
    this.addCrew();
    this.addManifest();
    this.loadVessels();
    this.loadRepresentatives();
    this.loadDocks();
    this.loadCrew();
  }

  private loadCrew() {
    this.personService.getAll().subscribe({
      next: (list) => (this.crewList = list),
      error: (err) => console.warn('Failed to load crew', err)
    });
  }

  private loadDocks() {
    this.dockService.getAll().subscribe({
      next: (list) => (this.dockList = list),
      error: (err) => console.warn('Failed to load docks', err)
    });
  }

  private loadVessels() {
    this.vesselService.getAll().subscribe({
      next: (list) => (this.vesselList = list),
      error: (err) => console.warn('Failed to load vessels', err)
    });
  }

  private loadRepresentatives() {
    this.repService.getAll().subscribe({
      next: (list) => (this.repList = list),
      error: (err) => console.warn('Failed to load representatives', err)
    });
  }

  // ====================================================
  //                  CREW FIXED HERE
  // ====================================================
  addCrew() {
    this.crew.push(
      this.fb.group({
        name: ['', Validators.required],
        citizenId: ['', Validators.required],
        nationality: [''],
        avaiable: [true]
      })
    );
  }

  onCrewSelected(citizenId: string, index: number) {
    const person = this.crewList.find((x) => x.citizenId === citizenId);
    if (!person) return;

    this.crew.at(index).patchValue({
      name: person.name,
      citizenId: person.citizenId,
      nationality: person.nationality,
      avaiable: person.avaiable
    });
  }

  removeCrew(i: number) {
    this.crew.removeAt(i);
  }

  // Security
  addSecurity() {
    this.security.push(this.fb.control(''));
  }

  removeSecurity(i: number) {
    this.security.removeAt(i);
  }

  onSecuritySelected(citizenId: string, index: number) {
    this.security.at(index).setValue(citizenId);
  }

  // Manifests
  addManifest() {
    this.manifests.push(
      this.fb.group({
        type: [0, Validators.required],
        processingTime: [0, Validators.required],
        containers: this.fb.array([])
      })
    );
    this.addContainer(this.manifests.length - 1);
  }

  removeManifest(i: number) {
    this.manifests.removeAt(i);
  }

  containersAt(index: number): FormArray {
    return this.manifests.at(index).get('containers') as FormArray;
  }

  addContainer(manifestIndex: number) {
    this.containersAt(manifestIndex).push(
      this.fb.group({
        containerId: ['', Validators.required],
        cargoType: [0, Validators.required],
        contents: [''],
        bay: [0],
        row: [0],
        tier: [0]
      })
    );
  }

  removeContainer(manifestIndex: number, containerIndex: number) {
    this.containersAt(manifestIndex).removeAt(containerIndex);
  }

  // Vessels
  addVessel() {
    this.vesselsArr.push(this.fb.control('', Validators.required));
  }

  removeVessel(i: number) {
    this.vesselsArr.removeAt(i);
  }

  getError(controlName: string) {
    const c = this.form.get(controlName);
    if (c?.hasError('required')) return 'Campo obrigatório';
    return null;
  }

  goBack() {
    this.router.navigate(['/vvn']);
  }

  submit() {
    this.error = null;

    if (this.form.invalid) {
      this.error = 'Por favor preencha os campos obrigatórios.';
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    const payload: any = {
      eta: raw.eta,
      etd: raw.etd,
      shippingAgentRepresentativeId: raw.shippingAgentRepresentativeId,
      captainId: raw.captainId,
      crewDto: raw.crewDto,
      securityMembersIds: raw.securityMembersIds || [],
      dangerousCargo: raw.dangerousCargo,
      specialInstructions: raw.specialInstructions,
      containersInfo: raw.containersInfo || [],
      assignedDockId: raw.assignedDockId || '',
      vesselsDto: raw.vessels.map((id) => ({ id }))
    };

    this.loading = true;
    this.service.create(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/vvn']);
      },
      error: (err) => {
        this.loading = false;
        console.error('Create error', err);
        this.error = err?.error?.message || err?.message || 'Erro ao criar VVN';
      }
    });
  }
}
