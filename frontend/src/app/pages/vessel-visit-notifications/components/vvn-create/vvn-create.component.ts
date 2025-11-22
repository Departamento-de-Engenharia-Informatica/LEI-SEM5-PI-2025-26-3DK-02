import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  ReactiveFormsModule,
  Validators,
  ValidationErrors,
  AbstractControl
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
    // seed with one crew and one manifest to make the UI friendlier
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
  // ISO 6346 validator (owner-code(4) + equipment-category + 6 digits + check digit)
  // Format: AAAA U 123456 7  -> Regex: 4 letters, [U/J/Z/R], 6 digits, 1 digit
  // Note: This checks format only and a simple check-digit pattern (presence), not the arithmetic check-digit algorithm.
  // If you want full check-digit algorithm validation, I can add it.
  // ====================================================
  iso6346Validator(control: AbstractControl): ValidationErrors | null {
    const raw = control.value;
    if (!raw) return null;
    const value = String(raw).toUpperCase().replace(/\s+/g, '');
    // 4 letters + equipment category (U/J/Z/R) + 6 digits + 1 digit
    const regex = /^[A-Z]{4}[UJZR]\d{6}\d$/;
    if (!regex.test(value)) {
      return { iso6346: 'Formato inválido (ISO 6346). Ex: ABCDU1234567 or ABCD U 123456 7' };
    }
    return null;
  }

  // ====================================================
  // CREW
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

  // ====================================================
  // MANIFESTS & CONTAINERS
  // ====================================================
  addManifest() {
    this.manifests.push(
      this.fb.group({
        type: [0, Validators.required],
        processingTime: [0, Validators.required],
        containers: this.fb.array([])
      })
    );
    // add an initial container for convenience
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
        containerId: ['', [Validators.required, this.iso6346Validator.bind(this)]],
        // keep cargoType required if your business needs it; remove Validators.required if optional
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

  // ====================================================
  // VESSELS
  // ====================================================
  addVessel() {
    this.vesselsArr.push(this.fb.control('', Validators.required));
  }

  removeVessel(i: number) {
    this.vesselsArr.removeAt(i);
  }

  // ====================================================
  // VALIDATIONS (Acceptance Criteria)
  // ====================================================
  validateManifests(): boolean {
    // at least one manifest is required (loading or unloading)
    if (this.manifests.length === 0) {
      this.error = 'Pelo menos um manifest (loading/unloading) deve ser adicionado.';
      return false;
    }
    // ensure each manifest has at least one container and containers are valid
    for (let i = 0; i < this.manifests.length; i++) {
      const containers = this.containersAt(i);
      if (!containers || containers.length === 0) {
        this.error = `Manifest #${i + 1} precisa de pelo menos 1 contentor.`;
        return false;
      }
      // check each container control validity
      for (let j = 0; j < containers.length; j++) {
        const c = containers.at(j);
        if (c.invalid) {
          this.error = `Contentor #${j + 1} do Manifest #${i + 1} inválido. Verifique o ID do container (ISO 6346) e campos obrigatórios.`;
          return false;
        }
      }
    }
    return true;
  }

  validateCrew(): boolean {
    this.error = null;

    if (this.crew.length === 0) {
      this.error = 'A tripulação deve ser preenchida.';
      return false;
    }

    const captainId = this.form.get('captainId')?.value;
    const crewIds = this.crew.controls.map(c => c.get('citizenId')?.value).filter(Boolean);

    if (!captainId) {
      this.error = 'O capitão deve ser selecionado.';
      return false;
    }

    if (!crewIds.includes(captainId)) {
      this.error = 'O capitão selecionado deve pertencer à tripulação.';
      return false;
    }

    for (const [idx, s] of this.security.controls.entries()) {
      const val = s.value;
      if (val && !crewIds.includes(val)) {
        this.error = `Membro de segurança #${idx + 1} deve pertencer à tripulação.`;
        return false;
      }
    }

    return true;
  }

  // Determine status based on completeness
  getStatus(): 'in_progress' | 'submitted' {
    // check core validity: top-level required + crew + manifests (including nested)
    const rootValid = this.form.valid;
    const crewValid = this.validateCrew();
    const manifestsValid = this.validateManifests();
    if (!rootValid || !crewValid || !manifestsValid) return 'in_progress';
    return 'submitted';
  }

  // ====================================================
  // HELPERS
  // ====================================================
  // mark nested arrays/controls as touched to surface validation errors in template
  private markAllTouchedDeep(control?: AbstractControl) {
    const ctrl = control || this.form;
    ctrl.markAsTouched({ onlySelf: false });
    // if it's a form array or group, recurse
    // @ts-ignore
    if ((ctrl as any).controls) {
      // iterate children
      const childControls = (ctrl as any).controls;
      if (Array.isArray(childControls)) {
        // FormArray: index-based
        for (const c of childControls) {
          this.markAllTouchedDeep(c);
        }
      } else {
        // FormGroup: keys
        for (const key of Object.keys(childControls)) {
          this.markAllTouchedDeep(childControls[key]);
        }
      }
    }
  }

  getError(controlName: string) {
    const c = this.form.get(controlName);
    if (!c) return null;
    if (c.hasError('required')) return 'Campo obrigatório';
    if (c.hasError('iso6346')) return c.getError('iso6346');
    return null;
  }

  goBack() {
    this.router.navigate(['/vvn']);
  }

  // ====================================================
  // SUBMIT (saves VVN, sets status to in_progress or submitted)
  // ====================================================
  submit() {
    this.error = null;

    // mark everything touched so UI will show errors
    this.markAllTouchedDeep();

    // validate crew first (gives clear errors)
    if (!this.validateCrew()) return;

    // validate manifests and nested containers
    if (!this.validateManifests()) return;

    // check top-level form validity
    if (this.form.invalid) {
      this.error = this.error || 'Por favor, preencha os campos obrigatórios.';
      return;
    }

    const raw = this.form.getRawValue();
    const status = this.getStatus();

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
      vesselsDto: (raw.vessels || []).map((id: any) => ({ id })),
      status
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

  // ====================================================
  // EXPLICIT SUBMIT FOR APPROVAL: sets status to 'submitted' and blocks when incomplete
  // ====================================================
  submitForApproval() {
    this.error = null;
    this.markAllTouchedDeep();

    if (!this.validateCrew()) {
      this.error = this.error || 'Preencha corretamente os dados da tripulação antes de submeter.';
      return;
    }
    if (!this.validateManifests()) {
      this.error = this.error || 'Preencha os manifests antes de submeter.';
      return;
    }
    if (this.form.invalid) {
      this.error = this.error || 'Há campos inválidos no formulário.';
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
      vesselsDto: (raw.vessels || []).map((id: any) => ({ id })),
      status: 'submitted'
    };

    this.loading = true;
    this.service.create(payload).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/vvn']);
      },
      error: (err) => {
        this.loading = false;
        console.error('Submit for approval error', err);
        this.error = err?.error?.message || err?.message || 'Erro ao submeter VVN';
      }
    });
  }
}
