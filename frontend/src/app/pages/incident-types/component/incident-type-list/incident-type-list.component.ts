import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BehaviorSubject, combineLatest, map } from 'rxjs';
import { Router } from '@angular/router';

import { MatTreeModule } from '@angular/material/tree';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FlatTreeControl } from '@angular/cdk/tree';
import { MatTreeFlattener, MatTreeFlatDataSource } from '@angular/material/tree';

import { IncidentTypeService } from '../../service/incident-type.service';
import { IncidentTypeDTO } from '../../models/incident-type.dto';

/* ========================= TIPOS ========================= */
interface IncidentTypeTreeNode extends IncidentTypeDTO {
  children?: IncidentTypeTreeNode[];
  level?: number;
}

interface FlatNode {
  expandable: boolean;
  code: string;
  name: string;
  isActive: boolean;
  level: number;
  domainId: string;
}

/* ========================= COMPONENTE ========================= */
@Component({
  selector: 'app-incident-type-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTreeModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './incident-type-list.component.html',
  styleUrls: ['./incident-type-list.component.scss']
})
export class IncidentTypeListComponent implements OnInit {

  private service = inject(IncidentTypeService);
  private router = inject(Router);

  loading$ = new BehaviorSubject<boolean>(true);
  filter = new BehaviorSubject<string>('');
  treeData$ = new BehaviorSubject<IncidentTypeTreeNode[]>([]);

  treeControl: FlatTreeControl<FlatNode>;
  treeFlattener: MatTreeFlattener<IncidentTypeTreeNode, FlatNode>;
  treeData: MatTreeFlatDataSource<IncidentTypeTreeNode, FlatNode>;

  constructor() {
    /* ================= FLATTENER ================= */
    this.treeFlattener = new MatTreeFlattener<IncidentTypeTreeNode, FlatNode>(
      node => ({
        expandable: !!node.children?.length,
        code: node.code,
        name: node.name,
        isActive: node.isActive ?? true,
        level: node.level ?? 0,
        domainId: node.domainId
      }),
      node => node.level ?? 0,
      node => node.expandable,
      node => node.children || []
    );

    this.treeControl = new FlatTreeControl<FlatNode>(
      node => node.level,
      node => node.expandable
    );

    this.treeData = new MatTreeFlatDataSource(this.treeControl, this.treeFlattener);
  }

  ngOnInit(): void {
    this.loadTree();

    combineLatest([this.treeData$, this.filter])
      .pipe(
        map(([nodes, _search]) => nodes)
      )
      .subscribe(data => {
        this.treeData.data = data;
      });
  }

  loadTree(): void {
    this.loading$.next(true);

    this.service.getHierarchy()
      .then(data => {
        this.treeData$.next(data as IncidentTypeTreeNode[]);
        this.loading$.next(false);
      })
      .catch(() => this.loading$.next(false));
  }

  matchesFilter(node: FlatNode): boolean {
    const search = this.filter.getValue().toLowerCase();
    return !search || node.name.toLowerCase().includes(search) || node.code.toLowerCase().includes(search);
  }

  deactivate(id: string): void {
    if (!id) return;

    this.service.deactivateIncidentType(id)
      .then(() => this.loadTree())
      .catch(err => console.error('Erro ao desativar tipo', err));
  }

  edit(node: FlatNode): void {
    this.router.navigate(['/incident-types/edit', node.domainId]);
  }

}
