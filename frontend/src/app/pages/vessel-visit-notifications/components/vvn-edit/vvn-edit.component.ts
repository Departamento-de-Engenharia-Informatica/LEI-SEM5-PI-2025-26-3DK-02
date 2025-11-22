import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MaterialModule } from '../../../../../shared/material.module';
import { FeedbackService } from '../../../../../shared/services/feedback.service';
import { VvnService } from '../../services/vvn.service';
import { VesselService, VesselDto } from '../../../../pages/vessel/services/vessel.service';
import { PersonInfoService, PersonInfoDto } from '../../../person-info.service';
import { ShippingAgentRepresentativeService, ShippingAgentRepresentativeDto } from '../../../shipping-agent/shipping-agent-representaive/shipping-agent-representative.service';
import { DockService, DockDTO } from '../../../docks/services/dock.service';
import { VesselVisitNotificationDto, CreatingVesselVisitNotificationDTO } from '../../models/vvn.dto';

@Component({
  selector: 'app-vvn-edit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MaterialModule],
  templateUrl: './vvn-edit.component.html',
  styleUrls: ['./vvn-edit.component.scss']
})
export class VvnEditComponent implements OnInit {

  form!: FormGroup;
  loading = false;

  vessels: VesselDto[] = [];
  persons: PersonInfoDto[] = [];
  representatives: ShippingAgentRepresentativeDto[] = [];
  docks: DockDTO[] = [];

  vvnId!: string;

  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private feedback = inject(FeedbackService);
  private vvnService = inject(VvnService);
  private vesselService = inject(VesselService);
  private personService = inject(PersonInfoService);
  private repService = inject(ShippingAgentRepresentativeService);
  private dockService = inject(DockService);

  ngOnInit(): void {
    this.vvnId = this.route.snapshot.paramMap.get('id') || '';
    this.buildForm();
    this.loadLookups();
    if (this.vvnId) this.loadVvn();
  }

  private buildForm(): void {
    this.form = this.fb.group({
      eta: ['', Validators.required],
      etd: ['', Validators.required],

      captainName: ['', Validators.required],
      securityMemberNames: this.fb.control([]),
      crew: this.fb.array([]),

      dangerousCargo: [false],
      specialInstructions: [''],

      representativeName: ['', Validators.required],

      vesselsNames: this.fb.control([]),
      containers: this.fb.array([]),

      assignedDockName: [''],

      status: ['in progress']
    });
  }

  get crew(): FormArray {
    return this.form.get('crew') as FormArray;
  }

  get containers(): FormArray {
    return this.form.get('containers') as FormArray;
  }

  private loadLookups(): void {
    this.vesselService.getAll().subscribe({ next: v => (this.vessels = v) });
    this.personService.getAll().subscribe({ next: p => (this.persons = p) });
    this.repService.getAll().subscribe({ next: r => (this.representatives = r) });
    this.dockService.getAll().subscribe({ next: d => (this.docks = d) });
  }

  private loadVvn(): void {
    this.loading = true;
    this.vvnService.getById(this.vvnId).subscribe({
      next: (vvn: VesselVisitNotificationDto) => {

        this.form.patchValue({
          eta: vvn.eta,
          etd: vvn.etd,
          dangerousCargo: vvn.dangerousCargo,
          specialInstructions: vvn.specialInstructions,
          representativeName: this.findRepNameById(vvn.shippingAgentRepresentativeId),
          vesselsNames: (vvn.vesselsDto ?? []).map(v => v.name),
          assignedDockName: this.findDockNameById(vvn.assignedDockId || ''),
          status: vvn.status || 'in progress'
        });

        const captainName = this.findPersonNameByCitizenId(vvn.captainId);
        if (captainName) this.form.patchValue({ captainName });

        this.form.get('securityMemberNames')?.setValue(
          (vvn.securityMembersIds ?? [])
            .map(id => this.findPersonNameByCitizenId(id))
            .filter(n => !!n)
        );

        this.crew.clear();
        (vvn.crewDto ?? []).forEach(c =>
          this.crew.push(
            this.fb.group({
              name: [c.name, Validators.required],
              citizenId: [c.citizenId]
            })
          )
        );

        this.containers.clear();
        (vvn.containersInfo ?? []).forEach(c =>
          this.containers.push(
            this.fb.group({
              type: [c.type],
              processingTime: [c.processingTime],
              totalContainers: [c.totalContainers || 0]
            })
          )
        );

        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.feedback.showError(err, 'Erro ao carregar VVN.');
        this.router.navigate(['/vvn']);
      }
    });
  }

  private findPersonByName(name: string): PersonInfoDto | undefined {
    return this.persons.find(p => p.name === name);
  }

  private findPersonNameByCitizenId(cid: string | undefined): string {
    if (!cid) return '';
    const p = this.persons.find(x => x.citizenId === cid);
    return p ? p.name : '';
  }

  private findVesselByName(name: string): VesselDto | undefined {
    return this.vessels.find(v => v.name === name);
  }

  private findRepByName(name: string): ShippingAgentRepresentativeDto | undefined {
    return this.representatives.find(r => r.name === name);
  }

  private findRepNameById(id: string | undefined): string {
    if (!id) return '';
    const r = this.representatives.find(x => x.id === id);
    return r ? r.name : '';
  }

  private findDockByName(name: string): DockDTO | undefined {
    return this.docks.find(d => d.name === name);
  }

  private findDockNameById(id: string | undefined): string {
    if (!id) return '';
    const d = this.docks.find(x => x.id === id);
    return d ? d.name : '';
  }

  addCrewMember(): void {
    this.crew.push(
      this.fb.group({
        name: ['', Validators.required],
        citizenId: ['']
      })
    );
  }

  removeCrewMember(index: number): void {
    this.crew.removeAt(index);
  }

  addContainer(): void {
    this.containers.push(
      this.fb.group({
        type: [0],
        processingTime: [0],
        totalContainers: [0]
      })
    );
  }

  removeContainer(i: number): void {
    this.containers.removeAt(i);
  }

  saveAsInProgress(): void {
    this.submitInternal('in progress');
  }

  submitAndSend(): void {
    this.submitInternal('submitted');
  }

  private submitInternal(targetStatus: string): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.feedback.showError('Por favor, corrija os erros no formulário.');
      return;
    }

    const raw = this.form.getRawValue();

    const captain = this.findPersonByName(raw.captainName);
    if (!captain) {
      this.feedback.showError('Capitão não encontrado na base de dados.');
      return;
    }

    const securityIds = (raw.securityMemberNames ?? [])
      .map((n: string) => this.findPersonByName(n)?.citizenId)
      .filter((x: any) => !!x) as string[];

    const crewDto = (raw.crew ?? []).map((c: any) => ({
      name: c.name,
      citizenId: c.citizenId || ''
    }) as PersonInfoDto);

    const vesselsDto = (raw.vesselsNames ?? []).map((n: string) => {
      const v = this.findVesselByName(n);
      return v
        ? v
        : ({ name: n, imo: '', vesselTypeId: '', operatorName: '' } as VesselDto);
    });

    const containersInfo = (raw.containers ?? []).map((c: any) => ({
      type: c.type,
      processingTime: c.processingTime,
      containers: []
    }));

    const rep = this.findRepByName(raw.representativeName);
    if (!rep) {
      this.feedback.showError('Representante não encontrado na base de dados.');
      return;
    }

    const assignedDock = this.findDockByName(raw.assignedDockName);

    const dto: CreatingVesselVisitNotificationDTO = {
      eta: raw.eta,
      etd: raw.etd,
      captainId: captain.citizenId,
      securityMembersIds: securityIds,
      crewDto: crewDto,
      dangerousCargo: !!raw.dangerousCargo,
      specialInstructions: raw.specialInstructions,
      shippingAgentRepresentativeId: rep.id || '',
      vesselsDto: vesselsDto,
      containersInfo: containersInfo,
      assignedDockId: assignedDock ? assignedDock.id : ''
    };

    this.loading = true;

    const finish = () => {
      this.loading = false;
      this.feedback.showSuccess('VVN guardado com sucesso.');
      this.router.navigate(['/vvn']);
    };

    if (this.vvnId) {
      const up: any = (this.vvnService as any).update?.(this.vvnId, dto);

      if (up && up.subscribe) {
        up.subscribe({
          next: finish,
          error: (err: any) => {
            this.loading = false;
            this.feedback.showError(err, 'Erro ao actualizar VVN.');
          }
        });
      } else {
        if (targetStatus === 'submitted') {
          this.vvnService.submit(this.vvnId).subscribe({
            next: finish,
            error: (err) => {
              this.loading = false;
              this.feedback.showError(err, 'Erro ao submeter VVN.');
            }
          });
        } else {
          this.loading = false;
          this.feedback.showError(
            'O método de actualização não está implementado no serviço.'
          );
        }
      }
    } else {
      this.vvnService.create(dto).subscribe({
        next: (res) => {
          if (targetStatus === 'submitted' && res?.id) {
            this.vvnService.submit(res.id).subscribe({
              next: finish,
              error: (err) => {
                this.loading = false;
                this.feedback.showError(err, 'Erro ao submeter VVN.');
              }
            });
          } else {
            finish();
          }
        },
        error: (err) => {
          this.loading = false;
          this.feedback.showError(err, 'Erro ao criar VVN.');
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/vvn']);
  }

  // ----------------------
  // VESSELS FUNCTIONS
  // ----------------------

  updateVesselName(index: number, newName: string) {
    const arr = [...(this.form.get('vesselsNames')?.value || [])];
    arr[index] = newName;
    this.form.get('vesselsNames')?.setValue(arr);
  }

  removeVesselAt(index: number) {
    const arr = [...(this.form.get('vesselsNames')?.value || [])];
    arr.splice(index, 1);
    this.form.get('vesselsNames')?.setValue(arr);
  }

  addVesselBlank() {
    const arr = [...(this.form.get('vesselsNames')?.value || [])];
    arr.push('');
    this.form.get('vesselsNames')?.setValue(arr);
  }

  // ----------------------
  // SECURITY FUNCTIONS
  // ----------------------

  updateSecurityMember(index: number, newName: string) {
    const arr = [...(this.form.get('securityMemberNames')?.value || [])];
    arr[index] = newName;
    this.form.get('securityMemberNames')?.setValue(arr);
  }

  removeSecurityMember(index: number) {
    const arr = [...(this.form.get('securityMemberNames')?.value || [])];
    arr.splice(index, 1);
    this.form.get('securityMemberNames')?.setValue(arr);
  }

  addSecurityMember() {
    const arr = [...(this.form.get('securityMemberNames')?.value || [])];
    arr.push('');
    this.form.get('securityMemberNames')?.setValue(arr);
  }

}
